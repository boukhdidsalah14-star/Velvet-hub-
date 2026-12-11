import React, { useMemo, useState } from "react";
import { createRoot } from "react-dom/client";
import { Search, Menu, X, Sparkles, Crown, Play, ArrowUpRight, ShieldCheck, Camera, Heart, ChevronDown } from "lucide-react";
import "./styles.css";

const categories = ["All creators", "Featured", "Fitness", "Cosplay", "Lifestyle", "Roleplay", "Art"];
const creators = [
  { name: "Mila Rose", handle: "@milarose", category: "Lifestyle", tag: "Featured", description: "Behind the scenes, daily moments & exclusive drops.", initials: "MR", tone: "rose", followers: "12.8k" },
  { name: "Nova V", handle: "@novav", category: "Cosplay", tag: "New", description: "Character looks, creative sets & studio diaries.", initials: "NV", tone: "plum", followers: "8.2k" },
  { name: "Kai Monroe", handle: "@kaimonroe", category: "Fitness", tag: "Popular", description: "Training, wellness and members-only routines.", initials: "KM", tone: "gold", followers: "21.4k" },
  { name: "Raven Lux", handle: "@ravenlux", category: "Roleplay", tag: "Creator pick", description: "Imaginative characters and cinematic storytelling.", initials: "RL", tone: "wine", followers: "6.7k" },
  { name: "Sienna Vale", handle: "@siennavale", category: "Art", tag: "New", description: "Creative process, portraits and visual experiments.", initials: "SV", tone: "copper", followers: "4.1k" },
  { name: "Ari Lane", handle: "@arilane", category: "Lifestyle", tag: "Popular", description: "Travel notes, personal style and more.", initials: "AL", tone: "midnight", followers: "15.3k" }
];

function App() {
  const [category, setCategory] = useState("All creators");
  const [query, setQuery] = useState("");
  const [showJoin, setShowJoin] = useState(false);
  const [mobileMenu, setMobileMenu] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const filtered = useMemo(() => creators.filter(c => (category === "All creators" || category === "Featured" ? category !== "Featured" || c.tag === "Featured" : c.category === category) && (c.name + c.handle + c.category).toLowerCase().includes(query.toLowerCase())), [category, query]);

  return <div className="app-shell">
    <div className="ad-strip"><span>ADVERTISEMENT</span><small>Your brand could be here</small><a href="#advertise">Advertise with us <ArrowUpRight size={13}/></a></div>
    <header className="site-header">
      <a className="brand" href="#"><span className="brand-mark">V</span><span>VALVET<span className="brand-light"> HUB</span></span></a>
      <nav className={mobileMenu ? "nav-links open" : "nav-links"}>
        <a className="active" href="#discover" onClick={() => setMobileMenu(false)}>Discover</a>
        <a href="#categories" onClick={() => setMobileMenu(false)}>Categories</a>
        <a href="#how" onClick={() => setMobileMenu(false)}>How it works</a>
      </nav>
      <div className="header-actions">
        <button className="login-btn" onClick={() => setShowJoin(true)}>Log in</button>
        <button className="gold-btn small" onClick={() => setShowJoin(true)}>Become a creator <ArrowUpRight size={15}/></button>
      </div>
      <button className="menu-toggle" onClick={() => setMobileMenu(!mobileMenu)} aria-label="Toggle navigation">{mobileMenu ? <X/> : <Menu/>}</button>
    </header>

    <main>
      <section className="hero">
        <div className="hero-glow"></div>
        <div className="hero-copy">
          <div className="eyebrow"><Sparkles size={14}/> THE CREATOR CLUB</div>
          <h1>Your world.<br/><em>Your rules.</em></h1>
          <p>Discover independent creators, explore their work, and connect with the people behind the content.</p>
          <div className="hero-actions">
            <a className="gold-btn" href="#discover">Explore creators <ArrowUpRight size={17}/></a>
            <button className="outline-btn" onClick={() => setShowJoin(true)}>Start creating</button>
          </div>
          <div className="hero-proof"><span><ShieldCheck size={15}/> Creator-first community</span><span><Crown size={15}/> Exclusive experiences</span></div>
        </div>
        <div className="hero-art" aria-label="Abstract burgundy and gold creator artwork">
          <div className="art-orbit orbit-one"></div><div className="art-orbit orbit-two"></div>
          <div className="art-core"><span>V</span><small>YOUR SPACE</small></div>
          <div className="art-label label-top">CREATE <b>·</b> CONNECT</div>
          <div className="art-label label-bottom">DISCOVER SOMETHING NEW</div>
        </div>
      </section>

      <section className="ad-banner" id="advertise">
        <div><span className="ad-kicker">VALVET PARTNERS</span><strong>Put your brand in the spotlight.</strong><p>Reach an audience that loves discovering what’s next.</p></div>
        <a href="mailto:partners@valvethub.com">Explore advertising <ArrowUpRight size={15}/></a>
        <small>ADVERTISEMENT</small>
      </section>

      <section className="discover-section" id="discover">
        <div className="section-heading"><div><div className="eyebrow">THE DIRECTORY</div><h2>Find your <em>people.</em></h2><p>Fresh faces, original ideas, and creators worth following.</p></div><div className="creator-count"><b>01</b><span>DISCOVER<br/>CREATORS</span></div></div>
        <div className="discovery-tools">
          <div className="search-box"><Search size={18}/><input value={query} onChange={e => setQuery(e.target.value)} placeholder="Search creators or categories..." /></div>
          <button className="filter-btn">Trending <ChevronDown size={15}/></button>
        </div>
        <div className="category-row" id="categories">{categories.map(c => <button key={c} className={category === c ? "category active" : "category"} onClick={() => setCategory(c)}>{c}</button>)}</div>
        <div className="creator-grid">{filtered.map((c, i) => <article className="creator-card" key={c.handle}>
          <div className={"creator-cover " + c.tone}><span className="cover-index">0{i+1}</span><span className="cover-tag">{c.tag}</span><div className="avatar-monogram">{c.initials}</div><span className="cover-orbit"></span></div>
          <div className="creator-info"><div className="creator-title"><div><h3>{c.name}</h3><span>{c.handle}</span></div><button className="heart-btn" aria-label={"Save " + c.name}><Heart size={17}/></button></div><p>{c.description}</p><div className="creator-meta"><span>{c.category}</span><span>{c.followers} followers</span></div><button className="view-creator" onClick={() => setShowJoin(true)}>View creator <ArrowUpRight size={15}/></button></div>
        </article>)}</div>
        {filtered.length === 0 && <div className="empty-state">No creators found. Try another search.</div>}
        <div className="center-action"><button className="outline-btn" onClick={() => {setCategory("All creators");setQuery("");}}>View all creators <ArrowUpRight size={15}/></button></div>
      </section>

      <section className="creator-cta" id="how"><div className="cta-symbol"><Camera size={28}/></div><div><div className="eyebrow">MADE FOR THE MAKERS</div><h2>Your audience is <em>waiting.</em></h2><p>Build your creator profile, share original work, and bring your community together. Add your own external membership links, too.</p></div><button className="gold-btn" onClick={() => setShowJoin(true)}>Create your profile <ArrowUpRight size={16}/></button></section>
    </main>

    <footer><a className="brand" href="#"><span className="brand-mark">V</span><span>VALVET<span className="brand-light"> HUB</span></span></a><span>© 2026 VALVET HUB. All rights reserved.</span><div><a href="#terms">Terms</a><a href="#privacy">Privacy</a><a href="mailto:support@valvethub.com">Contact</a></div></footer>
    <div className="bottom-ad"><span>ADVERTISEMENT</span><b>Discover more. Create more.</b><a href="#advertise">Advertise here <ArrowUpRight size={13}/></a></div>

    {showJoin && <div className="modal-backdrop" onClick={() => {setShowJoin(false);setSubmitted(false);}}><div className="join-modal" onClick={e => e.stopPropagation()}><button className="modal-close" onClick={() => {setShowJoin(false);setSubmitted(false);}}><X/></button>{submitted ? <><div className="modal-icon"><ShieldCheck/></div><h2>You're on the list.</h2><p>Creator registration will open when account services are connected. Thanks for your interest.</p><button className="gold-btn full" onClick={() => {setShowJoin(false);setSubmitted(false);}}>Got it</button></> : <><div className="eyebrow">JOIN THE COMMUNITY</div><h2>Make it <em>yours.</em></h2><p>Creator and member accounts are coming soon. Leave your email to register your interest.</p><form onSubmit={e => {e.preventDefault();setSubmitted(true);}}><label>Your email</label><input type="email" placeholder="you@example.com" required/><label>I want to</label><select defaultValue="creator"><option value="creator">Create content</option><option value="discover">Discover creators</option></select><button className="gold-btn full" type="submit">Continue <ArrowUpRight size={16}/></button></form><small className="modal-note">VALVET HUB is intended for adults aged 18 and over. Account verification and safety controls must be completed before launch.</small></>}</div></div>}
  </div>;
}

createRoot(document.getElementById("root")).render(<App/>);