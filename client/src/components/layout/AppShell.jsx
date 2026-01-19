import { useRef, useEffect } from 'react';
import { Outlet, Navigate } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import Sidebar from './Sidebar';
import ThemeToggle from '../ui/ThemeToggle';
import ToastContainer from '../ui/ToastContainer';
import './AppShell.css';

export default function AppShell() {
    const dispatch = useDispatch();
    const { token } = useSelector((state) => state.auth);

    useEffect(() => {
        if (token) {
            dispatch({ type: 'socket/connect' });
        }
        return () => {
            dispatch({ type: 'socket/disconnect' });
        };
    }, [dispatch, token]);

    return (
        <div className="app-shell">
            <Sidebar />

            <main className="main-content">
                <header className="top-bar glass">
                    <div className="spacer"></div>
                    <ThemeToggle />
                </header>

                <div className="content-area">
                    <Outlet />
                </div>
            </main>

            <ToastContainer />
        </div>
    );
}
