// src/components/SearchBox.jsx
import { useEffect, useRef, useState } from 'react';

export default function SearchBox({
  onSelect,
  lang = 'fr',
  placeholder = 'Rechercher un lieu...',
}) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
    const [selected, setSelected] = useState(false); 
  const timerRef = useRef(null);

  useEffect(() => {
    if  (!query || query.trim().length < 3 || selected) {
      setResults([]);
      return;
    }
    if (timerRef.current) clearTimeout(timerRef.current);

    timerRef.current = setTimeout(async () => {
      try {
        const url = new URL('https://nominatim.openstreetmap.org/search');
        url.searchParams.set('format', 'json');
        url.searchParams.set('q', query);
        url.searchParams.set('addressdetails', '1');
        url.searchParams.set('limit', '5');

        const resp = await fetch(url, {
          headers: {
            'Accept-Language': lang,
            'User-Agent': 'oss-front-office/1.0 (contact: example@example.com)',
          },
        });
        const data = await resp.json();
        setResults(data);
      } catch (e) {
        console.error('Erreur géocodage:', e);
      }
    }, 350);

    return () => clearTimeout(timerRef.current);
  }, [query, lang]);

  return (
    <div style={{ width: '100%', maxWidth: '100%', position: 'relative' }}>

      <input
        value={query}
        onChange={(e) => {
          setQuery(e.target.value);
          setSelected(false); 
        }}
        placeholder={placeholder}
        style={{
          width: '100%',
          outline: 'none',
          border: '1px solid #ddd',
          borderRadius: '8px',
          padding: '10px 12px',
          fontSize: 14,
        }}
      
      />
      {results.length > 0 && (
        <div
          style={{
            marginTop: 4,
            border: '1px solid #eee',
            borderRadius: '8px',
            background: 'white',
            maxHeight: 200,
            overflowY: 'auto',
            position: 'absolute',
            zIndex: 1000,
          }}
        >
          {results.map((r) => (
            <div
              key={r.place_id}
              onClick={() => {
                onSelect(r); // نبعث النتيجة للـ parent
                setQuery(r.display_name);
                setResults([]);
                 setSelected(true); 
              }}
              style={{
                padding: '8px 12px',
                cursor: 'pointer',
                borderBottom: '1px solid #f3f4f6',
              }}
              onMouseEnter={(e) => (e.currentTarget.style.background = '#f9fafb')}
              onMouseLeave={(e) => (e.currentTarget.style.background = 'white')}
            >
              {r.display_name}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
