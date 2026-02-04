import React, { useEffect, useState } from 'react';
import { supabase } from './lib/supabase';
import { UserPlus, Link, Check, X, Share2, Trash2 } from 'lucide-react';

const Admin = () => {
    const [guests, setGuests] = useState([]);
    const [newName, setNewName] = useState('');
    const [loading, setLoading] = useState(true);
    const [isAuthenticated, setIsAuthenticated] = useState(false);
    const [password, setPassword] = useState('');

    const ADMIN_PASSWORD = import.meta.env.VITE_ADMIN_PASSWORD;

    const handleLogin = (e) => {
        e.preventDefault();
        if (password === ADMIN_PASSWORD) {
            setIsAuthenticated(true);
        } else {
            alert('Contraseña incorrecta');
        }
    };

    useEffect(() => {
        if (isAuthenticated) {
            fetchGuests();
        }
    }, [isAuthenticated]);

    const fetchGuests = async () => {
        const { data, error } = await supabase
            .from('guests')
            .select('*')
            .order('created_at', { ascending: false });

        if (data) setGuests(data);
        setLoading(false);
    };

    const addGuest = async (e) => {
        e.preventDefault();
        if (!newName) return;

        const { data, error } = await supabase
            .from('guests')
            .insert([{ name: newName }])
            .select();

        if (error) {
            alert('Error: ' + error.message);
        } else if (data) {
            setGuests([data[0], ...guests]);
            setNewName('');
        }
    };

    const deleteGuest = async (id) => {
        if (!confirm('¿Estás seguro de que querés eliminar a este invitado?')) return;

        const { error } = await supabase
            .from('guests')
            .delete()
            .eq('id', id);

        if (error) {
            alert('Error al eliminar: ' + error.message);
        } else {
            setGuests(guests.filter(g => g.id !== id));
        }
    };

    const getLink = (id) => `${window.location.protocol}//${window.location.host}/invite/${id}`;

    const copyLink = (id) => {
        const url = getLink(id);

        if (navigator.clipboard && window.isSecureContext) {
            navigator.clipboard.writeText(url);
            alert('¡Link copiado!');
        } else {
            const textArea = document.createElement("textarea");
            textArea.value = url;
            textArea.style.position = "fixed";
            textArea.style.left = "-9999px";
            textArea.style.top = "0";
            document.body.appendChild(textArea);
            textArea.focus();
            textArea.select();
            try {
                document.execCommand('copy');
                alert('¡Link copiado!');
            } catch (err) {
                console.error('Error al copiar:', err);
            }
            document.body.removeChild(textArea);
        }
    };

    const shareLink = async (guest) => {
        const url = getLink(guest.id);
        const shareData = {
            title: 'Invitación Baby Shower',
            text: `¡Hola ${guest.name}! Te invito al Baby Shower de Emilia Isabella. Mirá la invitación acá:`,
            url: url
        };

        try {
            if (navigator.share) {
                await navigator.share(shareData);
            } else {
                // Fallback direct to WhatsApp
                const waUrl = `https://wa.me/?text=${encodeURIComponent(shareData.text + " " + url)}`;
                window.open(waUrl, '_blank');
            }
        } catch (err) {
            console.error('Error compartiendo:', err);
        }
    };

    if (!isAuthenticated) {
        return (
            <div className="admin-container login">
                <div className="login-card">
                    <h1>Baby Admin 👶</h1>
                    <p>Ingresá la contraseña para continuar</p>
                    <form onSubmit={handleLogin} className="login-form">
                        <input
                            type="password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            placeholder="Contraseña"
                            className="admin-input-premium"
                            autoFocus
                        />
                        <button type="submit" className="btn-add-premium">
                            ENTRAR
                        </button>
                    </form>
                </div>
            </div>
        );
    }

    if (loading && isAuthenticated) {
        return (
            <div className="admin-container login">
                <div className="loader-wrapper">
                    <div className="spinner"></div>
                    <p>Cargando invitados...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="admin-container">

            <form onSubmit={addGuest} className="admin-form">
                <input
                    type="text"
                    value={newName}
                    onChange={(e) => setNewName(e.target.value)}
                    placeholder="Escribí el nombre del invitado..."
                    className="admin-input-premium"
                />
                <button type="submit" className="btn-add-premium">
                    <UserPlus size={20} /> AGREGAR
                </button>
            </form>

            <div className="admin-stats">
                <div className="stat-card">
                    <span>Total</span>
                    <strong>{guests.length}</strong>
                </div>
                <div className="stat-card">
                    <span>Confirmados</span>
                    <strong>{guests.filter(g => g.is_confirmed).length}</strong>
                </div>
            </div>

            <div className="guest-list-premium">
                {guests.map(guest => (
                    <div key={guest.id} className="guest-card-premium">
                        <div className="guest-info">
                            <h3>{guest.name}</h3>
                            <span className={`status-pill ${guest.is_confirmed ? 'confirmed' : 'pending'}`}>
                                {guest.is_confirmed ? <Check size={14} /> : <X size={14} />}
                                {guest.is_confirmed ? 'Confirmado' : 'Pendiente'}
                            </span>
                        </div>
                        <div className="guest-actions-premium">
                            <button onClick={() => copyLink(guest.id)} className="action-btn copy" title="Copiar link">
                                <Link size={18} />
                            </button>
                            <button onClick={() => shareLink(guest)} className="action-btn share" title="Compartir">
                                <Share2 size={18} />
                            </button>
                            <button onClick={() => deleteGuest(guest.id)} className="action-btn delete" title="Eliminar">
                                <Trash2 size={18} />
                            </button>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default Admin;
