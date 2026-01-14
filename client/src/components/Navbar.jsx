import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useSocket } from '../context/SocketContext';
import { useEffect } from 'react';

const Navbar = () => {
    const { user, logout } = useAuth();
    const socket = useSocket();
    const navigate = useNavigate();

    useEffect(() => {
        if (socket) {
            socket.on('notification', (data) => {
                alert(data.message);
            });
        }
    }, [socket]);

    const handleLogout = async () => {
        await logout();
        navigate('/login');
    };

    return (
        <nav className="bg-white shadow-md">
            <div className="container mx-auto px-4 py-4 flex justify-between items-center">
                <Link to="/" className="text-2xl font-bold text-blue-600">GigFlow</Link>
                <div className="space-x-4">
                    {user ? (
                        <>
                            <span className="text-gray-600">Welcome, {user.name}</span>
                            <Link to="/" className="text-gray-600 hover:text-blue-600">Dashboard</Link>
                            <Link to="/gigs/create" className="text-gray-600 hover:text-blue-600">Post Gig</Link>
                            <button
                                onClick={handleLogout}
                                className="bg-red-500 text-white px-4 py-2 rounded hover:bg-red-600 transition duration-200"
                            >
                                Logout
                            </button>
                        </>
                    ) : (
                        <>
                            <Link to="/login" className="text-gray-600 hover:text-blue-600">Login</Link>
                            <Link
                                to="/register"
                                className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 transition duration-200"
                            >
                                Register
                            </Link>
                        </>
                    )}
                </div>
            </div>
        </nav>
    );
};

export default Navbar;
