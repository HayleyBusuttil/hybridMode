import "./Home.css";

export function Home() {
  return (
    <main>
      <section className="hero">
        <div className="hero-overlay" />

        <div className="hero-content">
          <p className="hero-kicker">New Collection</p>

          <h1>
            Modern essentials.
            <br />
            Effortless style.
          </h1>

          <p className="hero-text">
            Discover a curated selection of fashion pieces designed for everyday
            wear.
          </p>

          <a href="/shop" className="hero-button">
            Shop Now
          </a>
        </div>
      </section>
    </main>
  );
}
