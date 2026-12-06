// ============================================================================
// MyConstructionManager - Site Daily Report (SDR) UI (US-2.1 - GA, Must)
// ============================================================================
// PLACEHOLDER COMPONENT - Replace with full implementation
//
// PLACEHOLDERS TO REPLACE:
// - [API_ENDPOINT] - Replace with actual API base URL
// - [CAMERA_API] - Replace with actual camera/gallery capture API
// - [OFFLINE_STORAGE_API] - Replace with offline storage implementation
// - [LANGUAGE_TOGGLE_API] - Replace with language toggle implementation
// ============================================================================

import React, { useState } from 'react';

export default function SDRForm() {
  const [formData, setFormData] = useState({
    reportDate: new Date().toISOString().split('T')[0],
    projectId: '',
    projectName: '',
    weather: 'Sunny',
    laborCountOwn: 0,
    laborCountSubcontractor: 0,
    workCompleted: '',
    workPlanned: '',
    materialConsumed: '',
    delaysIssues: '',
    language: 'en',
    photos: [],
  });

  const [language, setLanguage] = useState('en');

  const translations = {
    en: {
      title: 'Site Daily Report (SDR)',
      reportDate: 'Report Date',
      projectId: 'Project ID',
      projectName: 'Project Name',
      weather: 'Weather',
      laborCountOwn: 'Labor Count (Own)',
      laborCountSubcontractor: 'Labor Count (Subcontractor)',
      workCompleted: 'Work Completed',
      workPlanned: 'Work Planned',
      materialConsumed: 'Material Consumed',
      delaysIssues: 'Delays / Issues',
      photos: 'Photos (Camera/Gallery)',
      language: 'Language',
      submit: 'Submit SDR',
      submitting: 'Submitting...',
      offline: 'Offline - Saved Locally',
      synced: 'Synced',
      syncFailed: 'Sync Failed',
    },
    hi: {
      title: 'दैनिक स्थल रिपोर्ट (एसडीआर)',
      reportDate: 'रिपोर्ट तारीख',
      projectId: 'परियोजना आईडी',
      projectName: 'परियोजना का नाम',
      weather: 'मौसम',
      laborCountOwn: 'श्रमिक संख्या (स्वयं)',
      laborCountSubcontractor: 'श्रमिक संख्या (उप-ठेकेदार)',
      workCompleted: 'कार्य पूरा हुआ',
      workPlanned: 'कार्य योजना',
      materialConsumed: 'सामग्री खपत',
      delaysIssues: 'देर / समस्याएँ',
      photos: 'तस्वीरें (कैमरा/गैलरी)',
      language: 'भाषा',
      submit: 'एसडीआर सबमिट करें',
      submitting: 'जमा हो रहा है...',
      offline: 'ऑफलाइन - स्थानीय रूप से सहेजा गया',
      synced: 'सिंक किया गया',
      syncFailed: 'सिंक विफल',
    },
  };

  const t = (key: string) => translations[language][key] || translations.en[key];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // TODO: Call POST /api/v1/sdr API endpoint
    // const response = await fetch('[API_ENDPOINT]/api/v1/sdr', {
    //   method: 'POST',
    //   headers: { 'Content-Type': 'application/json' },
    //   body: JSON.stringify(formData),
    // });
    console.log('Submitting SDR:', formData);
  };

  return (
    <div style={{ padding: '2rem', fontFamily: 'system-ui, sans-serif' }}>
      <h1>{t('title')}</h1>
      <p>US-2.1 - Mobile SDR Form (GA, Must)</p>

      <div style={{ display: 'flex', gap: '1rem', marginBottom: '1rem' }}>
        <button
          onClick={() => setLanguage('en')}
          style={{ padding: '8px 16px', border: '1px solid #ccc', borderRadius: '4px', background: language === 'en' ? '#e7f3fe' : 'white', cursor: 'pointer' }}
        >
          English
        </button>
        <button
          onClick={() => setLanguage('hi')}
          style={{ padding: '8px 16px', border: '1px solid #ccc', borderRadius: '4px', background: language === 'hi' ? '#e7f3fe' : 'white', cursor: 'pointer' }}
        >
          हिंदी
        </button>
      </div>

      <form onSubmit={handleSubmit} style={{ maxWidth: '800px', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
          <div>
            <label>{t('reportDate')}</label>
            <input
              type="date"
              value={formData.reportDate}
              onChange={(e) => setFormData({...formData, reportDate: e.target.value})}
              required
            />
          </div>
          <div>
            <label>{t('weather')}</label>
            <select
              value={formData.weather}
              onChange={(e) => setFormData({...formData, weather: e.target.value})}
            >
              <option value="Sunny">Sunny</option>
              <option value="Rainy">Rainy</option>
              <option value="Cloudy">Cloudy</option>
              <option value="Windy">Windy</option>
              <option value="Stormy">Stormy</option>
            </select>
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
          <div>
            <label>{t('projectId')}</label>
            <input
              type="text"
              value={formData.projectId}
              onChange={(e) => setFormData({...formData, projectId: e.target.value})}
              required
            />
          </div>
          <div>
            <label>{t('projectName')}</label>
            <input
              type="text"
              value={formData.projectName}
              onChange={(e) => setFormData({...formData, projectName: e.target.value})}
              required
            />
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
          <div>
            <label>{t('laborCountOwn')}</label>
            <input
              type="number"
              value={formData.laborCountOwn}
              onChange={(e) => setFormData({...formData, laborCountOwn: parseInt(e.target.value) || 0})}
              required
            />
          </div>
          <div>
            <label>{t('laborCountSubcontractor')}</label>
            <input
              type="number"
              value={formData.laborCountSubcontractor}
              onChange={(e) => setFormData({...formData, laborCountSubcontractor: parseInt(e.target.value) || 0})}
              required
            />
          </div>
        </div>

        <div>
          <label>{t('workCompleted')}</label>
          <textarea
            value={formData.workCompleted}
            onChange={(e) => setFormData({...formData, workCompleted: e.target.value})}
            rows="3"
            required
          />
        </div>

        <div>
          <label>{t('workPlanned')}</label>
          <textarea
            value={formData.workPlanned}
            onChange={(e) => setFormData({...formData, workPlanned: e.target.value})}
            rows="3"
            required
          />
        </div>

        <div>
          <label>{t('materialConsumed')}</label>
          <textarea
            value={formData.materialConsumed}
            onChange={(e) => setFormData({...formData, materialConsumed: e.target.value})}
            rows="2"
          />
        </div>

        <div>
          <label>{t('delaysIssues')}</label>
          <textarea
            value={formData.delaysIssues}
            onChange={(e) => setFormData({...formData, delaysIssues: e.target.value})}
            rows="2"
          />
        </div>

        <div>
          <label>{t('photos')}</label>
          <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
            {formData.photos.map((photo, idx) => (
              <div key={idx} style={{ border: '1px solid #ccc', borderRadius: '4px', padding: '0.5rem', position: 'relative' }}>
                <img src={photo.data} alt="Site photo" style={{ maxWidth: '100px', maxHeight: '100px' }} />
                <button type="button" onClick={() => {
                  const photos = [...formData.photos];
                  photos.splice(idx, 1);
                  setFormData({...formData, photos});
                }} style={{ position: 'absolute', top: '0', right: '0', background: 'red', color: 'white', border: 'none', borderRadius: '50%', width: '20px', height: '20px', cursor: 'pointer', fontSize: '10px' }}>×</button>
              </div>
            ))}
            <button type="button" onClick={() => {
              // TODO: Implement camera/gallery capture
              console.log('Capture photo');
            }} style={{ padding: '8px 16px', background: '#007bff', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' }}>
              📷 Capture Photo
            </button>
          </div>
        </div>

        <button type="submit" style={{ padding: '12px 24px', background: '#28a745', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer', fontSize: '16px' }}>
          {t('submit')}
        </button>
      </form>
    </div>
  );
}