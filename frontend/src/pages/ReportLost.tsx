import React, { useState, useEffect } from 'react';
import { ItemForm } from '../components/items/ItemForm';
import { api } from '../lib/api';
import { Location } from '../types';

interface ReportLostProps {
  navigate: (route: string) => void;
}

export const ReportLost: React.FC<ReportLostProps> = ({ navigate }) => {
  const [locations, setLocations] = useState<Location[]>([]);

  useEffect(() => {
    api.getLocations().then((res) => setLocations(res.locations || [])).catch(() => {});
  }, []);

  const handleSubmit = async (data: any) => {
    const res = await api.createItem({
      ...data,
      type: 'LOST',
      colour: data.colour || data.color || 'Not specified',
      occurred_at: data.occurred_at || data.event_time,
      location_other: data.location_other || data.location_spot
    });
    window.dispatchEvent(
      new CustomEvent('rymec:notification', {
        detail: {
          message: `🔍 Lost Report Registered: "${res.item?.title || data.title}". Handover Code: ${res.item?.handover_code || 'Ready on Handover Desk'}`,
        },
      })
    );
    navigate('/my-items');
  };

  return <ItemForm kind="lost" onSubmit={handleSubmit} locations={locations} />;
};
