const express = require('express');
const router = express.Router();
const { db, sha256, generateCaseSensitiveCode, sendEmail } = require('../lib/db');
const { sendWhatsAppNotification } = require('../services/whatsappService');
const { authenticate, optionalAuthenticate } = require('../middleware/auth');
const { checkReportRateLimit, checkDuplicateReport } = require('../lib/duplicateGuard');

// GET /api/items (C3 Browse & Search)
router.get('/', optionalAuthenticate, async (req, res) => {
  const {
    type,
    category,
    location,
    status,
    search,
    my_items,
    sort = 'newest',
    page = 1,
    limit
  } = req.query;

  let list = await db.getPublicItemsAsync(req.user);

  // Filter by current user's own reports
  if (my_items === 'true') {
    if (!req.user) {
      return res.json({ items: [], totalItems: 0, totalPages: 1, currentPage: 1 });
    }
    list = list.filter(i => String(i.user_id) === String(req.user.id));
  }

  // Filter by Type (LOST / FOUND)
  if (type && (type === 'LOST' || type === 'FOUND')) {
    list = list.filter(i => i.type === type);
  }

  // Filter by Category
  if (category && category !== 'All') {
    list = list.filter(i => i.category.toLowerCase() === category.toLowerCase());
  }

  // Filter by Location
  if (location && location !== 'All') {
    list = list.filter(i => i.location_id === location || i.location_slug === location);
  }

  // Filter by Status
  if (status && status !== 'All') {
    list = list.filter(i => i.status.toLowerCase() === status.toLowerCase());
  }

  // Keyword Search (C3)
  if (search && search.trim()) {
    const q = search.trim().toLowerCase();
    list = list.filter(i =>
      i.title.toLowerCase().includes(q) ||
      i.description.toLowerCase().includes(q) ||
      (i.brand && i.brand.toLowerCase().includes(q)) ||
      (i.colour && i.colour.toLowerCase().includes(q)) ||
      (i.location_name && i.location_name.toLowerCase().includes(q))
    );
  }

  // Sort
  if (sort === 'oldest') {
    list.sort((a, b) => new Date(a.occurred_at) - new Date(b.occurred_at));
  } else {
    // Default newest
    list.sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
  }

  // Pagination
  const pageNum = Math.max(1, parseInt(page, 10) || 1);
  const defaultLimit = my_items === 'true' ? 50 : 12;
  const pageSize = Math.max(1, Math.min(50, parseInt(limit, 10) || defaultLimit));
  const totalItems = list.length;
  const totalPages = Math.ceil(totalItems / pageSize) || 1;
  const paginated = list.slice((pageNum - 1) * pageSize, pageNum * pageSize);

  res.json({
    items: paginated,
    totalItems,
    totalPages,
    currentPage: pageNum
  });
});

// GET /api/items/locations
router.get('/locations/list', (req, res) => {
  res.json({ locations: db.locations });
});

// GET /api/items/:id (C4 Item Details)
router.get('/:id', optionalAuthenticate, async (req, res) => {
  if (typeof db.getAllItemsFromDatabase === 'function') {
    await db.getAllItemsFromDatabase();
  }
  const item = db.getItemById(req.params.id, req.user);
  if (!item) {
    return res.status(404).json({ error: 'Item not found or restricted' });
  }

  // Custody events timeline (U3)
  const events = db.custodyEvents
    .filter(e => e.item_id === item.id)
    .sort((a, b) => new Date(a.created_at) - new Date(b.created_at));

  // Possible matches (U1) - only show to owner, targeted student, or admin
  let itemMatches = [];
  const isOwner = req.user && req.user.id === item.user_id;
  const isAdmin = req.user && req.user.role === 'ADMIN';

  if (isOwner || isAdmin) {
    const rawMatches = db.matches.filter(
      m => m.lost_item_id === item.id || m.found_item_id === item.id
    );

    itemMatches = rawMatches.map(m => {
      const isLost = m.lost_item_id === item.id;
      const matchedItemId = isLost ? m.found_item_id : m.lost_item_id;
      const otherItem = db.items.find(i => i.id === matchedItemId);
      const loc = db.locations.find(l => l.id === otherItem?.location_id);

      return {
        id: m.id,
        score: m.score,
        reasons: m.reasons,
        created_at: m.created_at,
        matchedItem: otherItem ? {
          id: otherItem.id,
          title: otherItem.title,
          category: otherItem.category,
          type: otherItem.type,
          colour: otherItem.colour,
          location_name: loc ? loc.name : 'Campus',
          image_path: otherItem.image_path,
          status: otherItem.status
        } : null
      };
    }).sort((a, b) => b.score - a.score);
  }

  // If item is Found, check if current user has an active claim
  let userClaim = null;
  if (req.user) {
    userClaim = db.claims.find(c => c.item_id === item.id && c.claimant_id === req.user.id) || null;
  }

  res.json({
    item,
    custodyEvents: events,
    matches: itemMatches,
    userClaim
  });
});

// POST /api/items (C2 Report Form)
router.post('/', authenticate, async (req, res) => {
  let {
    type,
    title,
    category,
    description,
    colour,
    color,
    brand,
    location_id,
    location_other,
    location_spot,
    occurred_at,
    event_time,
    timestamp,
    image_path,
    held_at,
    verify_question,
    verify_answer,
    secret_question,
    is_anonymous,
    id_roll_no
  } = req.body;

  // Harmonize synonyms & field names between forms
  const resolvedColour = (colour || color || 'Not specified').trim();
  const resolvedOccurredAt = occurred_at || event_time || timestamp || new Date().toISOString();
  const resolvedLocationOther = (location_other || location_spot || req.body.location || '').trim();
  const resolvedVerifyQuestion = (verify_question || secret_question || '').trim() || null;

  // Validation: Ensure mandatory core fields are present with friendly, specific messages
  if (!type) {
    return res.status(400).json({ error: 'Please choose whether the item was LOST or FOUND.' });
  }
  if (!title || !title.trim()) {
    return res.status(400).json({ error: 'Please provide an item title (e.g. Casio Scientific Calculator or Black Leather Wallet).' });
  }
  if (!category || !category.trim()) {
    return res.status(400).json({ error: 'Please select a valid item category.' });
  }
  if (!description || !description.trim()) {
    return res.status(400).json({ error: 'Please provide a detailed description (e.g. brand, stickers, scratches, or where it was last seen).' });
  }

  // Rate Limiting (U15)
  const rateLimitCheck = checkReportRateLimit(req.user.id);
  if (!rateLimitCheck.allowed) {
    return res.status(429).json({ error: rateLimitCheck.error });
  }

  // Duplicate Check (U15)
  const dupCheck = checkDuplicateReport(req.user.id, { title, description, category }, db.items);
  if (dupCheck.isDuplicate) {
    return res.status(409).json({
      error: 'Duplicate Report Warning: You already have an active report for this category with similar details.',
      duplicateItem: dupCheck.matchedItem,
      similarity: Math.round(dupCheck.similarity * 100)
    });
  }

  let isPrivate = false;
  let targetRoll = null;

  // U2 ID-Card Instant Notify
  if (category === 'ID card' && type === 'FOUND') {
    if (id_roll_no && id_roll_no.trim()) {
      targetRoll = id_roll_no.trim().toUpperCase();
      const studentProfile = db.profiles.find(p => p.roll_no === targetRoll);
      if (studentProfile) {
        isPrivate = true; // Hidden from public browse and search!
        // Instant private notification
        db.notifications.push({
          id: `notif-${Date.now()}-id`,
          user_id: studentProfile.id,
          message: `🚨 Private Alert: Your College ID Card (${targetRoll}) was found on campus. You can claim it directly.`,
          link: `/dashboard`,
          is_read: false,
          created_at: new Date().toISOString()
        });
      } else {
        // Unknown student: keep private for security desk
        isPrivate = true;
      }
    }
  }

  const itemId = `item-${Date.now()}`;
  const handoverCode = generateCaseSensitiveCode(6);
  const now = new Date().toISOString();

  const newItem = {
    id: itemId,
    user_id: req.user.id,
    type,
    title: title.trim(),
    category: category.trim(),
    description: description.trim(),
    colour: resolvedColour,
    brand: brand ? brand.trim() : null,
    location_id: location_id || null,
    location_other: resolvedLocationOther || null,
    occurred_at: new Date(resolvedOccurredAt).toISOString(),
    image_path: image_path || (type === 'LOST' ? '/images/rymec-building.png' : '/images/rymec-campus.png'),
    held_at: type === 'FOUND' ? (held_at || 'With me') : null,
    verify_question: type === 'FOUND' ? resolvedVerifyQuestion : null,
    verify_answer_hash: type === 'FOUND' && verify_answer ? sha256(verify_answer) : null,
    handover_code: handoverCode,
    is_anonymous: Boolean(is_anonymous),
    is_private: isPrivate,
    id_roll_no: targetRoll,
    status: 'OPEN',
    created_at: now,
    updated_at: now
  };

  db.items.unshift(newItem);

  // Persist to Neon Postgres items table
  if (typeof db.saveItemToDatabase === 'function') {
    try {
      await db.saveItemToDatabase(newItem);
    } catch (err) {
      console.warn('[DB] Item DB persist warning:', err.message);
    }
  }

  const locObj = db.locations.find(l => l.id === location_id);
  const locName = locObj ? locObj.name : (location_other || 'Campus Grounds');
  const zoneName = locObj ? locObj.parent_zone : 'General Campus';
  db.logUserActivity({
    user_id: req.user.id,
    user_name: req.user.name,
    user_email: req.user.email,
    role: req.user.role,
    action: type === 'LOST' ? 'REPORT_LOST_ITEM' : 'REPORT_FOUND_ITEM',
    location_name: locName,
    campus_zone: zoneName,
    details: `${type}: "${title}" (${category}, Color: ${colour}) at ${locName}`
  });

  // Initial custody event (U3)
  db.custodyEvents.push({
    id: `ce-${Date.now()}-init`,
    item_id: newItem.id,
    claim_id: null,
    actor_id: req.user.id,
    action: type === 'LOST' ? 'REPORTED' : (is_anonymous ? 'DEPOSITED' : 'FOUND'),
    note: is_anonymous
      ? 'Item deposited anonymously at Campus Security Desk'
      : (type === 'LOST' ? 'Lost item report submitted by student' : 'Found item reported on campus portal'),
    created_at: now
  });

  // U1: Run explainable match engine!
  const createdMatches = db.runMatchingForNewItem(newItem);

  // In-app notification + Real Email notification to reporter (Lost / Found)
  db.notifications.push({
    id: `notif-${Date.now()}-report`,
    user_id: req.user.id,
    message: `${type === 'LOST' ? '🔍 Lost' : '📦 Found'} Report Confirmed: "${newItem.title}" at ${locName}. Case-Sensitive Handover Code: ${handoverCode}`,
    link: `/items/${newItem.id}`,
    is_read: false,
    created_at: now
  });

  if (req.user.email) {
    await sendEmail({
      to: req.user.email,
      subject: `${type === 'LOST' ? 'Lost Item Report Confirmed' : 'Found Item Report Confirmed'}: ${newItem.title}`,
      body: `Hello ${req.user.name},\n\nYour ${type} report for "${newItem.title}" has been registered on RYMEC ReClaim-iT.\n\nKeep your 6-character case-sensitive handover code safe for Handover Desk QR verification: ${handoverCode}`,
      itemTitle: newItem.title,
      metadata: {
        eventType: type.toLowerCase(),
        Type: type,
        Category: newItem.category,
        Location: locName,
        'Handover Code (Case-Sensitive)': handoverCode,
        'Matches Found': createdMatches.length
      }
    });
  }

  if (req.user.phone) {
    await sendWhatsAppNotification({
      toPhone: req.user.phone,
      message: `${type === 'LOST' ? '🔍' : '📦'} *RYMEC ReClaim-iT ${type} Report Confirmed*\n\n*Item:* ${newItem.title}\n*Location:* ${locName}\n*Handover Code (Case-Sensitive):* \`${handoverCode}\`\n\nView QR Pass: https://rymec-reclaim-it.vercel.app/handover`
    });
  }

  // Send private email if ID card belongs to a registered student
  if (category === 'ID card' && type === 'FOUND' && targetRoll) {
    const targetStudent = db.profiles.find(p => p.roll_no === targetRoll);
    if (targetStudent && targetStudent.email) {
      await sendEmail({
        to: targetStudent.email,
        subject: `Private Alert: Your College ID Card (${targetRoll}) Was Found`,
        body: `Hello ${targetStudent.name},\n\nYour College ID Card (${targetRoll}) was reported found at ${locName}. Please sign in to RYMEC ReClaim-iT to claim it.`,
        itemTitle: newItem.title,
        metadata: { eventType: 'id_alert', Location: locName }
      });
    }
  }

  res.status(201).json({
    message: 'Report submitted successfully',
    item: db.getItemById(newItem.id, req.user),
    matchesFound: createdMatches.length,
    isPrivate
  });
});

// PUT /api/items/:id (Edit Report / Mark Resolved)
router.put('/:id', authenticate, async (req, res) => {
  if (typeof db.getAllItemsFromDatabase === 'function') {
    await db.getAllItemsFromDatabase();
  }
  const item = db.items.find(i => i.id === req.params.id);
  if (!item) {
    return res.status(404).json({ error: 'Item not found' });
  }

  const isOwner = String(item.user_id) === String(req.user.id);
  const isAdmin = req.user.role === 'ADMIN';

  if (!isOwner && !isAdmin) {
    return res.status(403).json({ error: 'You are not authorized to edit this report' });
  }

  const prevStatus = item.status;
  const { title, description, colour, brand, location_id, status } = req.body;
  if (title) item.title = title.trim();
  if (description) item.description = description.trim();
  if (colour) item.colour = colour.trim();
  if (brand !== undefined) item.brand = brand ? brand.trim() : null;
  if (location_id) item.location_id = location_id;
  if (status && ['OPEN', 'MATCHED', 'CLAIMED', 'RETURNED', 'ARCHIVED', 'DONATED', 'REMOVED'].includes(status)) {
    item.status = status;
  }
  item.updated_at = new Date().toISOString();

  if (typeof db.saveItemToDatabase === 'function') {
    await db.saveItemToDatabase(item);
  }

  // If marked resolved / RETURNED, record custody event + notify via in-app & Email
  if (item.status === 'RETURNED' && prevStatus !== 'RETURNED') {
    db.custodyEvents.push({
      id: `ce-${Date.now()}-res`,
      item_id: item.id,
      claim_id: null,
      actor_id: req.user.id,
      action: 'RETURNED',
      note: `Case marked as resolved (RETURNED) by ${req.user.name}.`,
      created_at: item.updated_at
    });

    db.notifications.push({
      id: `notif-${Date.now()}-resolved`,
      user_id: item.user_id,
      message: `✅ Case Resolved: "${item.title}" has been marked as RETURNED.`,
      link: `/items/${item.id}`,
      is_read: false,
      created_at: item.updated_at
    });

    const owner = db.profiles.find(p => String(p.id) === String(item.user_id));
    const recipientEmail = (owner && owner.email) || req.user.email;
    if (recipientEmail) {
      await sendEmail({
        to: recipientEmail,
        subject: `Case Resolved: ${item.title}`,
        body: `Hello ${(owner && owner.name) || req.user.name},\n\nYour ${item.type} report "${item.title}" has been marked as RESOLVED (RETURNED) on RYMEC ReClaim-iT.`,
        itemTitle: item.title,
        metadata: { eventType: 'resolved', Status: 'RETURNED', 'Updated By': req.user.name }
      });
    }

    const recipientPhone = (owner && owner.phone) || req.user.phone;
    if (recipientPhone) {
      await sendWhatsAppNotification({
        toPhone: recipientPhone,
        message: `✅ *RYMEC ReClaim-iT Case Resolved*\n\nYour ${item.type} report *"${item.title}"* has been marked *RETURNED (Resolved)* by ${req.user.name}.`
      });
    }
  }

  // Re-run matching on edit
  db.runMatchingForNewItem(item);

  res.json({ message: 'Item updated successfully', item: db.getItemById(item.id, req.user) });
});

// DELETE /api/items/:id (Close/Delete Report)
router.delete('/:id', authenticate, async (req, res) => {
  if (typeof db.getAllItemsFromDatabase === 'function') {
    await db.getAllItemsFromDatabase();
  }
  const item = db.items.find(i => i.id === req.params.id);
  if (!item) {
    return res.status(404).json({ error: 'Item not found' });
  }

  const isOwner = String(item.user_id) === String(req.user.id);
  const isAdmin = req.user.role === 'ADMIN';

  if (!isOwner && !isAdmin) {
    return res.status(403).json({ error: 'Unauthorized to delete this report' });
  }

  item.status = 'REMOVED';
  item.updated_at = new Date().toISOString();

  if (typeof db.saveItemToDatabase === 'function') {
    await db.saveItemToDatabase(item);
  }

  res.json({ message: 'Item report removed successfully' });
});

// POST /api/items/:id/abuse (C4 Abuse Reporting)
router.post('/:id/abuse', authenticate, (req, res) => {
  const { reason } = req.body;
  if (!reason || !reason.trim()) {
    return res.status(400).json({ error: 'Reason for report is required' });
  }

  const item = db.items.find(i => i.id === req.params.id);
  if (!item) {
    return res.status(404).json({ error: 'Item not found' });
  }

  const newReport = {
    id: `ab-${Date.now()}`,
    item_id: item.id,
    reporter_id: req.user.id,
    reason: reason.trim(),
    resolved: false,
    created_at: new Date().toISOString()
  };

  db.abuseReports.push(newReport);
  res.status(201).json({ message: 'Report submitted. Campus security will review promptly.' });
});

module.exports = router;
