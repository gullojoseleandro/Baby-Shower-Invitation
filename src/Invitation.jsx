import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { supabase } from './lib/supabase';
import { CheckCircle, X } from 'lucide-react';

const Invitation = () => {
    const { id } = useParams();
    const [guest, setGuest] = useState(null);
    const [loading, setLoading] = useState(true);
    const [confirming, setConfirming] = useState(false);
    const [showGifts, setShowGifts] = useState(false);

    const [showSuccess, setShowSuccess] = useState(false);

    useEffect(() => {
        if (id) {
            fetchGuest();
        }
    }, [id]);

    const fetchGuest = async () => {
        const { data, error } = await supabase
            .from('guests')
            .select('*')
            .eq('id', id)
            .single();

        if (data) setGuest(data);
        setLoading(false);
    };

    const confirmAttendance = async () => {
        if (guest.is_confirmed) return;

        setConfirming(true);
        const { error } = await supabase
            .from('guests')
            .update({ is_confirmed: true, confirmed_at: new Date() })
            .eq('id', id);

        if (!error) {
            setGuest({ ...guest, is_confirmed: true });
            setShowSuccess(true);
        }
        setConfirming(false);
    };

    if (loading) return <div style={{ padding: '50px', textAlign: 'center' }}>Cargando invitación...</div>;
    if (!guest) return <div style={{ padding: '50px', textAlign: 'center', background: 'white', minHeight: '100vh' }}>
        <h2>Invitación no encontrada</h2>
        <p>Por favor solicita el link nuevamente.</p>
    </div>;

    return (
        <div className="invitation-container">
            <div className="invitation-wrapper">
                {/* The image defines the container size */}
                <img src="/invitacion.png" alt="Baby Shower" className="invitation-image" />

                {/* Confirmation Status Tag */}
                {guest.is_confirmed && (
                    <div className="status-overlay">
                        <CheckCircle size={16} /> Confirmado
                    </div>
                )}

                {/* Hotspots are now relative to the image-sized wrapper */}
                <a
                    href="https://maps.app.goo.gl/f42JUmJJN5TyuAph7"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hotspot hotspot-maps"
                    title='Ubicación'
                />

                <button
                    onClick={confirmAttendance}
                    className="hotspot hotspot-confirm"
                    disabled={guest.is_confirmed || confirming}
                    title='Confirmar asistencia'
                />

                <button
                    onClick={() => setShowGifts(true)}
                    className="hotspot hotspot-gifts"
                    title='Lista de regalos'
                />
            </div>

            {/* Success Confirmation Modal */}
            {showSuccess && (
                <div className="modal-overlay success" onClick={() => setShowSuccess(false)}>
                    <div className="modal-content success-card" onClick={e => e.stopPropagation()}>
                        <div className="success-icon-wrapper">
                            <CheckCircle size={60} />
                        </div>
                        <h2>¡Confirmado!</h2>
                        <p>Gracias <strong>{guest.name}</strong>, tu asistencia ha sido registrada con éxito.</p>
                        <p className="success-subtext">¡Nos vemos el 22 de Febrero!</p>
                        <button className="btn-close-success" onClick={() => setShowSuccess(false)}>
                            CERRAR
                        </button>
                    </div>
                </div>
            )}

            {/* Gift List Modal */}
            {showGifts && (
                <div className="modal-overlay" onClick={() => setShowGifts(false)}>
                    <div className="modal-content" onClick={e => e.stopPropagation()}>
                        <button className="modal-close" onClick={() => setShowGifts(false)}><X /></button>
                        <img src="/regalos.png" alt="Lista de regalos" className="gift-image" />
                    </div>
                </div>
            )}
        </div>
    );
};

export default Invitation;
