import logo from "../assets/logo.svg";
import wordmark from "../assets/text-logo.png";

interface HeaderProps {
  onHome: () => void;
}

const Header = ({ onHome }: HeaderProps) => (
  <header className="header">
    <button className="header__home" onClick={onHome} aria-label="rapviz home">
      <img src={logo} className="header__logo" alt="" />
      <img src={wordmark} className="header__wordmark" alt="rapviz" />
    </button>
  </header>
);

export default Header;
