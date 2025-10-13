import { Link, useLocation } from "react-router-dom";

export default function Navbar(){
  const { pathname } = useLocation();
  const Item = ({to, children}) => (
    <Link to={to} className="badge" style={{marginRight:10, opacity: pathname===to?1:.75}}>
      {children}
    </Link>
  );
  return (
    <div style={{position:"sticky", top:0, zIndex:50, backdropFilter:"blur(8px)"}}>
      <div className="surface">
        <div className="container" style={{display:"flex", gap:12, alignItems:"center"}}>
          <div style={{fontWeight:700}}>UnHinged</div>
          <div style={{marginLeft:"auto"}}>
            <Item to="/guest">Guest</Item>
            <Item to="/home">Home</Item>
            <Item to="/profile">Profile</Item>
            <Item to="/chat">Chat</Item>
            <Item to="/admin/users">Admin</Item>
            <Item to="/api">API</Item>
          </div>
        </div>
      </div>
    </div>
  );
}
