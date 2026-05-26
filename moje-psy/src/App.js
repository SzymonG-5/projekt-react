import React, { useState, useEffect } from 'react';
import { Dog, Search, RefreshCw, Heart, Sun, Moon, Zap } from 'lucide-react';

const API_KEY = "live_gV63UGAusVGB3qxLQrYxRMmCmgAskous6k3GvNxiMTbpXI8SVFn4q9MXER7uaNz9";

function App() {
  const [dogs, setDogs] = useState([]);
  const [favorites, setFavorites] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [view, setView] = useState("all"); 
  const [isDarkMode, setIsDarkMode] = useState(true);

  useEffect(() => {
    fetchDogs();
    const savedFavs = JSON.parse(localStorage.getItem('dogFavs')) || [];
    setFavorites(savedFavs);
    const savedTheme = localStorage.getItem('theme');
    if (savedTheme === 'light') setIsDarkMode(false);
  }, []);

  const fetchDogs = async () => {
    setLoading(true);
    try {
      const res = await fetch(`https://api.thedogapi.com/v1/breeds?limit=80`, {
        headers: { 'x-api-key': API_KEY }
      });
      const data = await res.json();
      setDogs(data);
    } catch (err) { console.error(err); }
    setLoading(false);
  };

  const toggleTheme = () => {
    const newTheme = !isDarkMode;
    setIsDarkMode(newTheme);
    localStorage.setItem('theme', newTheme ? 'dark' : 'light');
  };

  const toggleFavorite = (dog) => {
    let updatedFavs;
    if (favorites.find(f => f.id === dog.id)) {
      updatedFavs = favorites.filter(f => f.id !== dog.id);
    } else {
      updatedFavs = [...favorites, dog];
    }
    setFavorites(updatedFavs);
    localStorage.setItem('dogFavs', JSON.stringify(updatedFavs));
  };

  const displayedDogs = (view === "all" ? dogs : favorites)
    .filter(d => d.name.toLowerCase().includes(searchTerm.toLowerCase()));

  const theme = {
    bg: isDarkMode ? '#0f172a' : '#f8fafc',
    card: isDarkMode ? '#1e293b' : '#ffffff',
    text: isDarkMode ? '#f8fafc' : '#1e293b',
    subText: isDarkMode ? '#94a3b8' : '#64748b',
    border: isDarkMode ? '#334155' : '#e2e8f0',
    accent: '#3b82f6'
  };

  return (
    <div style={{ ...styles.container, backgroundColor: theme.bg, color: theme.text }}>
      <header style={styles.header}>
        <div style={styles.topBar}>
          <div style={{...styles.stats, color: theme.subText}}>
             <span>Liczba ras: {displayedDogs.length}</span>
          </div>
          <button onClick={toggleTheme} style={{...styles.themeBtn, backgroundColor: theme.card, color: theme.text}}>
            {isDarkMode ? <Sun size={20} /> : <Moon size={20} />}
          </button>
        </div>

        <h1 style={styles.title}><Dog size={44} color={theme.accent} /> DogExpert <span style={{color: theme.accent}}>Pro</span></h1>
        
        <div style={styles.nav}>
          <button onClick={() => setView("all")} style={view === "all" ? styles.activeBtn : {...styles.btn, backgroundColor: theme.card, color: theme.text}}>Wszystkie rasy</button>
          <button onClick={() => setView("favs")} style={view === "favs" ? styles.activeBtn : {...styles.btn, backgroundColor: theme.card, color: theme.text}}>Moje Ulubione ({favorites.length})</button>
        </div>

        <div style={styles.searchWrapper}>
          <Search size={20} style={styles.searchIcon} />
          <input
            type="text"
            placeholder="Szukaj rasy..."
            style={{...styles.input, backgroundColor: theme.card, color: theme.text, borderColor: theme.border}}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </header>

      <main style={styles.grid}>
        {loading ? (
          <div style={styles.loader}><RefreshCw className="spinner" size={50} color={theme.accent} /></div>
        ) : displayedDogs.length > 0 ? (
          displayedDogs.map(dog => (
            <div key={dog.id} style={{...styles.card, backgroundColor: theme.card, borderColor: theme.border}}>
              <div style={styles.imgWrap}>
                <img src={dog.image?.url} alt={dog.name} style={styles.image} loading="lazy" />
                <button onClick={() => toggleFavorite(dog)} style={styles.favBtn}>
                  <Heart 
                    fill={favorites.find(f => f.id === dog.id) ? "#f87171" : "transparent"} 
                    color={favorites.find(f => f.id === dog.id) ? "#f87171" : "#fff"} 
                  />
                </button>
              </div>
              <div style={styles.cardContent}>
                <h3 style={styles.dogName}>{dog.name}</h3>
                <p style={{...styles.info, color: theme.subText}}><strong>Waga:</strong> {dog.weight.metric} kg</p>
                <p style={{...styles.info, color: theme.subText}}><strong>Temperament:</strong> {dog.temperament || "Towarzyski"}</p>
                <div style={styles.footerRow}>
                    <span style={styles.tag}><Zap size={12} /> {dog.life_span}</span>
                </div>
              </div>
            </div>
          ))
        ) : (
          <div style={styles.empty}>
            <p>Nie znaleziono żadnych piesków... 🦴</p>
          </div>
        )}
      </main>
      
      {/* Dodatkowy odstęp na dole zamiast stopki */}
      <div style={{ height: '60px' }}></div>
    </div>
  );
}

const styles = {
  container: { minHeight: '100vh', padding: '20px', transition: 'all 0.3s ease', fontFamily: '"Segoe UI", sans-serif' },
  topBar: { maxWidth: '1200px', margin: '0 auto 20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' },
  stats: { fontSize: '0.85rem', fontWeight: '500' },
  themeBtn: { border: 'none', padding: '10px', borderRadius: '12px', cursor: 'pointer', display: 'flex', alignItems: 'center' },
  header: { textAlign: 'center', marginBottom: '40px' },
  title: { fontSize: '3rem', fontWeight: '900', marginBottom: '20px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '15px' },
  nav: { display: 'flex', justifyContent: 'center', gap: '15px', marginBottom: '25px' },
  btn: { padding: '12px 24px', borderRadius: '12px', border: 'none', cursor: 'pointer', transition: '0.2s', fontWeight: '600' },
  activeBtn: { padding: '12px 24px', borderRadius: '12px', border: 'none', backgroundColor: '#3b82f6', color: '#fff', cursor: 'pointer', fontWeight: '700' },
  searchWrapper: { position: 'relative', maxWidth: '600px', margin: '0 auto' },
  searchIcon: { position: 'absolute', left: '18px', top: '16px', color: '#3b82f6' },
  input: { width: '100%', padding: '16px 16px 16px 50px', borderRadius: '15px', border: '2px solid transparent', fontSize: '1rem', outline: 'none' },
  grid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '30px', maxWidth: '1200px', margin: '0 auto' },
  card: { borderRadius: '20px', overflow: 'hidden', border: '1px solid' },
  imgWrap: { position: 'relative', height: '230px' },
  image: { width: '100%', height: '100%', objectFit: 'cover' },
  favBtn: { position: 'absolute', top: '15px', right: '15px', background: 'rgba(0,0,0,0.5)', border: 'none', borderRadius: '50%', padding: '10px', cursor: 'pointer', backdropFilter: 'blur(5px)' },
  cardContent: { padding: '20px' },
  dogName: { margin: '0 0 12px 0', fontSize: '1.4rem', fontWeight: '700' },
  info: { fontSize: '0.9rem', margin: '6px 0', lineHeight: '1.5' },
  footerRow: { marginTop: '15px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' },
  tag: { background: 'rgba(59, 130, 246, 0.1)', color: '#3b82f6', padding: '6px 12px', borderRadius: '8px', fontSize: '0.75rem', fontWeight: '700', display: 'flex', alignItems: 'center', gap: '5px' },
  loader: { gridColumn: '1/-1', textAlign: 'center', padding: '100px' },
  empty: { gridColumn: '1/-1', textAlign: 'center', padding: '50px' }
};

export default App;