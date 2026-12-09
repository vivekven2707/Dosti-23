import "./globals.css";
export const metadata={title:"Live Dosti",description:"Friendship, text chat and live video"};
export default function RootLayout({children}:{children:React.ReactNode}){return <html lang="mr"><body><header><nav className="nav"><a className="brand" href="/">❤️ Live Dosti</a><div className="links"><a href="/friends">Friends</a><a href="/wallet">Wallet</a><a href="/profile">Profile</a><a href="/login">Login</a></div></nav></header>{children}<footer>Live Dosti · सुरक्षित आणि आदरयुक्त मैत्री</footer></body></html>}
