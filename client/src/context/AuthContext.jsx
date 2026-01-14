import { createContext, useState, useEffect, useContext } from 'react';
import axios from '../api/axios';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const checkUserLoggedIn = async () => {
            try {
                // We can add an endpoint to get current user profile if cookie exists
                // For now, we'll rely on local storage or just initial state if we had a persistent "me" endpoint
                // Since the requirements didn't explicitly ask for a "me" endpoint, we'll persist user in localStorage for simple state sync
                // But for security with HttpOnly cookies, we usually need a /me endpoint.
                // Let's assume we might add one or just handle login/logout state.

                // For this assignment, let's check localStorage for basic persistence if we save user data there on login
                const storedUser = localStorage.getItem('user');
                if (storedUser) {
                    setUser(JSON.parse(storedUser));
                }
            } catch (error) {
                console.error(error);
            } finally {
                setLoading(false);
            }
        };

        checkUserLoggedIn();
    }, []);

    const login = async (email, password) => {
        const res = await axios.post('/auth/login', { email, password });
        setUser(res.data);
        localStorage.setItem('user', JSON.stringify(res.data));
        return res.data;
    };

    const register = async (name, email, password, role) => {
        const res = await axios.post('/auth/register', { name, email, password, role });
        setUser(res.data);
        localStorage.setItem('user', JSON.stringify(res.data));
        return res.data;
    };

    const logout = async () => {
        await axios.post('/auth/logout');
        setUser(null);
        localStorage.removeItem('user');
    };

    return (
        <AuthContext.Provider value={{ user, login, register, logout, loading }}>
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => useContext(AuthContext);
