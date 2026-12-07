const Footer = () => {
  const year = new Date().getFullYear();

  return (
    <div className="footer">
      <p className="footer-text">
        Lyrics from <a href="https://lrclib.net">LRCLIB</a>. Pronunciations from
        the CMU Pronouncing Dictionary.
      </p>
      <p className="footer-text">&copy; {year} RapViz</p>
    </div>
  );
};

export default Footer;
