import React, { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { MessageCircle, X, CheckCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';

interface Props {
    whatsapp: string | null;
    contextType: string; // e.g., "Nivel AFI" or "Curso AFI"
    contextName: string; // e.g., "Afírmate" or "Sanidad Interior"
    triggerLabel: string;
    triggerClassName?: string;
    triggerVariant?: 'default' | 'outline';
}

export default function AfiWhatsAppModal({
    whatsapp,
    contextType,
    contextName,
    triggerLabel,
    triggerClassName = '',
    triggerVariant = 'default',
}: Props) {
    const [showModal, setShowModal] = useState(false);
    const [message, setMessage] = useState('');
    const [sent, setSent] = useState(false);

    const header = `🏫 *Escuela AFI — ${contextType}: ${contextName}*`;

    const handleSend = () => {
        if (!whatsapp || !message.trim()) return;

        const text = `${header}\n\n${message.trim()}\n\n_Enviado desde la página de ${contextType.toLowerCase()}_`;
        const waUrl = `https://wa.me/${whatsapp}?text=${encodeURIComponent(text)}`;

        setSent(true);
        setTimeout(() => {
            window.location.href = waUrl;
        }, 800);
    };

    return (
        <>
            <Button
                variant={triggerVariant}
                size="lg"
                className={triggerClassName}
                onClick={() => setShowModal(true)}
            >
                <MessageCircle className="h-5 w-5" />
                {triggerLabel}
            </Button>

            <AnimatePresence>
                {showModal && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4"
                        onClick={() => setShowModal(false)}
                    >
                        <motion.div
                            initial={{ opacity: 0, scale: 0.95, y: 20 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.95, y: 20 }}
                            transition={{ duration: 0.2 }}
                            className="relative w-full max-w-lg max-h-[90vh] overflow-y-auto rounded-2xl bg-white dark:bg-gray-900 shadow-2xl"
                            onClick={(e) => e.stopPropagation()}
                        >
                            <div className="flex items-center justify-between border-b border-gray-100 dark:border-gray-800 px-6 py-4">
                                <div>
                                    <h3 className="font-display text-lg font-bold text-foreground dark:text-white">
                                        Solicitar información
                                    </h3>
                                    <p className="text-xs text-muted-foreground mt-0.5">
                                        {contextType}: {contextName}
                                    </p>
                                </div>
                                <button
                                    onClick={() => setShowModal(false)}
                                    className="flex h-8 w-8 items-center justify-center rounded-full text-muted-foreground hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
                                >
                                    <X className="h-5 w-5" />
                                </button>
                            </div>

                            <div className="p-6 space-y-5">
                                <div className="bg-green-50 dark:bg-green-950/20 rounded-xl p-4 border border-green-200 dark:border-green-800">
                                    <p className="text-sm font-medium text-green-800 dark:text-green-300 flex items-center gap-2">
                                        <MessageCircle className="h-4 w-4" />
                                        Se enviará por WhatsApp
                                    </p>
                                    <p className="text-xs text-green-700 dark:text-green-400 mt-1">
                                        El mensaje incluirá automáticamente el encabezado: <strong>Escuela AFI — {contextType}: {contextName}</strong>
                                    </p>
                                </div>

                                <div>
                                    <Label htmlFor="afi-message">Tu mensaje *</Label>
                                    <Textarea
                                        id="afi-message"
                                        required
                                        rows={4}
                                        value={message}
                                        onChange={(e) => setMessage(e.target.value)}
                                        placeholder="Escribe tu consulta, interés o solicitud aquí..."
                                        className="mt-1"
                                    />
                                </div>

                                <Button
                                    onClick={handleSend}
                                    disabled={!message.trim() || sent}
                                    className="w-full h-12 rounded-full bg-[#25D366] text-white font-semibold shadow-lg shadow-[#25D366]/20 hover:bg-[#128C7E] transition-colors disabled:opacity-70"
                                >
                                    {sent ? (
                                        <span className="flex items-center gap-2">
                                            <CheckCircle className="h-5 w-5" />
                                            ¡Abriendo WhatsApp!
                                        </span>
                                    ) : (
                                        <>
                                            <MessageCircle className="h-5 w-5" />
                                            Enviar por WhatsApp
                                        </>
                                    )}
                                </Button>
                            </div>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>
        </>
    );
}
