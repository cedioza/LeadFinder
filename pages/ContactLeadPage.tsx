
import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useLeads } from '../App';

const ContactLeadPage: React.FC = () => {
    const { id } = useParams<{ id: string }>();
    const { properties } = useLeads();
    const navigate = useNavigate();

    const property = properties.find(p => p.id === id);

    // Steps: 1 = Extract, 2 = Template, 3 = Send, 4 = Done
    const [currentStep, setCurrentStep] = useState(1);
    const [extracting, setExtracting] = useState(false);
    const [extractedData, setExtractedData] = useState<any>(null);
    const [templateMessage, setTemplateMessage] = useState('');
    const [sending, setSending] = useState(false);
    const [sent, setSent] = useState(false);
    const [error, setError] = useState('');

    const [generatingTemplate, setGeneratingTemplate] = useState(false);

    // Simulate extraction
    useEffect(() => {
        if (currentStep === 1 && property) {
            setExtracting(true);
            const timer = setTimeout(() => {
                setExtractedData({
                    title: property.title,
                    price: property.price,
                    location: property.location || 'N/A',
                    street: property.street || 'N/A',
                    zipCode: property.zipCode || 'N/A',
                    sqft: property.sqft,
                    beds: property.beds,
                    baths: property.baths,
                    floor: property.floor || 'N/A',
                    phone: property.phone || 'N/A',
                    source: property.source || 'N/A',
                    url: property.url || 'N/A',
                    propertyType: property.propertyType === '2' ? 'Apartment' : property.propertyType === '1' ? 'House' : property.propertyType || 'N/A',
                });
                setExtracting(false);
            }, 1500);
            return () => clearTimeout(timer);
        }
    }, [currentStep, property]);

    // Generate template via Mistral AI when extracted data is ready and step is 2
    useEffect(() => {
        let active = true;
        const generateMessage = async () => {
            if (currentStep === 2 && extractedData && !templateMessage) {
                setGeneratingTemplate(true);
                try {
                    const res = await fetch('/api/contact/generate-template', {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({ propertyData: extractedData })
                    });
                    const data = await res.json();
                    if (active) {
                        if (data.success) {
                            setTemplateMessage(data.message);
                        } else {
                            setTemplateMessage(`🏠 <b>Real Estate Radar</b>\n\nError: Failed to generate. ${data.error}`);
                        }
                    }
                } catch (e: any) {
                    if (active) setTemplateMessage(`Error connecting to AI: ${e.message}`);
                } finally {
                    if (active) setGeneratingTemplate(false);
                }
            }
        };
        generateMessage();
        return () => { active = false; };
    }, [currentStep, extractedData, templateMessage]);

    const handleSendTelegram = async () => {
        if (!property) return;
        setSending(true);
        setError('');
        try {
            const res = await fetch('/api/contact/telegram', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    propertyId: property.id,
                    message: templateMessage
                })
            });
            const data = await res.json();
            if (data.success) {
                setSent(true);
                setCurrentStep(4);
            } else {
                setError(data.error || 'Failed to send message');
            }
        } catch (e: any) {
            setError(e.message || 'Network error');
        } finally {
            setSending(false);
        }
    };

    if (!property) {
        return (
            <div className="max-w-[900px] mx-auto py-12 px-4 text-center">
                <span className="material-symbols-outlined text-6xl text-gray-300 mb-4 block">search_off</span>
                <h2 className="text-2xl font-bold mb-2">Property not found</h2>
                <p className="text-gray-500 mb-6">The property you're trying to contact is no longer available.</p>
                <Link to="/fotocasa" className="text-primary font-bold hover:underline">← Back to Fotocasa</Link>
            </div>
        );
    }

    const steps = [
        { num: 1, label: 'Extract Data', icon: 'database', desc: 'Pull property details from DB' },
        { num: 2, label: 'Generate Template', icon: 'edit_note', desc: 'Create personalized message' },
        { num: 3, label: 'Send Contact', icon: 'send', desc: 'Deliver via Telegram' },
        { num: 4, label: 'Completed', icon: 'check_circle', desc: 'Contact delivered' },
    ];

    return (
        <div className="max-w-[1100px] mx-auto py-8 px-4 md:px-10">
            {/* Breadcrumbs */}
            <div className="flex items-center gap-2 mb-6 text-sm">
                <Link to="/fotocasa" className="text-gray-500 hover:text-primary">Fotocasa</Link>
                <span className="text-gray-400">/</span>
                <span className="font-semibold text-primary">Contact Lead</span>
            </div>

            {/* Header */}
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
                <div>
                    <h1 className="text-3xl font-black tracking-tight flex items-center gap-3">
                        <span className="material-symbols-outlined text-teal-500 text-3xl">contact_mail</span>
                        Contact Lead
                    </h1>
                    <p className="text-[#617589] mt-1">Automated outreach pipeline for <span className="font-semibold">{property.title}</span></p>
                </div>
                <div className="flex items-center gap-2 px-3 py-1.5 bg-blue-50 dark:bg-blue-900/20 rounded-lg border border-blue-200 dark:border-blue-800">
                    <span className="material-symbols-outlined text-blue-500 text-sm">apartment</span>
                    <span className="text-sm font-bold text-blue-700 dark:text-blue-300">€{property.price.toLocaleString()}</span>
                    <span className="text-xs text-gray-500">· {property.sqft} m² · {property.beds} beds</span>
                </div>
            </div>

            {/* Step Progress Bar */}
            <div className="flex items-center justify-between mb-10 px-4">
                {steps.map((step, i) => (
                    <React.Fragment key={step.num}>
                        <div className="flex flex-col items-center gap-2 relative">
                            <div className={`size-14 rounded-full flex items-center justify-center text-white font-bold text-lg transition-all duration-500 shadow-lg ${currentStep > step.num ? 'bg-green-500 scale-100' :
                                currentStep === step.num ? 'bg-teal-500 scale-110 ring-4 ring-teal-200 dark:ring-teal-800' :
                                    'bg-gray-300 dark:bg-gray-700 scale-95'
                                }`}>
                                <span className="material-symbols-outlined text-2xl">
                                    {currentStep > step.num ? 'check' : step.icon}
                                </span>
                            </div>
                            <span className={`text-xs font-bold text-center ${currentStep >= step.num ? 'text-teal-600 dark:text-teal-400' : 'text-gray-400'}`}>
                                {step.label}
                            </span>
                            <span className="text-[10px] text-gray-400 text-center hidden md:block">{step.desc}</span>
                        </div>
                        {i < steps.length - 1 && (
                            <div className={`flex-1 h-1 mx-2 rounded-full transition-all duration-700 ${currentStep > step.num ? 'bg-green-400' : 'bg-gray-200 dark:bg-gray-700'
                                }`} />
                        )}
                    </React.Fragment>
                ))}
            </div>

            {/* Main Content Area */}
            <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
                {/* Left: Process Panel */}
                <div className="lg:col-span-3 space-y-6">
                    {/* Step 1: Extract */}
                    <div className={`bg-white dark:bg-gray-900 rounded-xl border-2 transition-all duration-300 p-6 ${currentStep === 1 ? 'border-teal-300 dark:border-teal-700 shadow-lg shadow-teal-100 dark:shadow-teal-900/20' : 'border-gray-200 dark:border-gray-800 opacity-70'
                        }`}>
                        <div className="flex items-center gap-3 mb-4">
                            <div className="size-8 rounded-lg bg-teal-100 dark:bg-teal-900/30 flex items-center justify-center">
                                <span className="material-symbols-outlined text-teal-600 text-lg">database</span>
                            </div>
                            <h3 className="font-bold text-lg">Step 1: Extract Lead Data</h3>
                            {currentStep > 1 && <span className="material-symbols-outlined text-green-500 ml-auto">check_circle</span>}
                        </div>
                        <p className="text-sm text-gray-500 mb-4">The system queries the database and extracts all relevant property information to build a contact profile.</p>

                        {extracting && (
                            <div className="flex items-center gap-3 p-4 bg-teal-50 dark:bg-teal-900/20 rounded-lg animate-pulse">
                                <span className="material-symbols-outlined text-teal-500 animate-spin">sync</span>
                                <span className="text-sm font-medium text-teal-700 dark:text-teal-300">Extracting property data from database...</span>
                            </div>
                        )}

                        {extractedData && currentStep === 1 && (
                            <div className="space-y-3">
                                <div className="bg-gray-50 dark:bg-gray-800 rounded-lg p-4 font-mono text-xs space-y-1 max-h-48 overflow-y-auto">
                                    {Object.entries(extractedData).map(([key, val]) => (
                                        <div key={key} className="flex">
                                            <span className="text-teal-600 dark:text-teal-400 w-28 shrink-0">{key}:</span>
                                            <span className="text-gray-700 dark:text-gray-300">{String(val)}</span>
                                        </div>
                                    ))}
                                </div>
                                <button
                                    onClick={() => setCurrentStep(2)}
                                    className="w-full py-3 bg-teal-500 hover:bg-teal-600 text-white rounded-lg font-bold text-sm transition-colors shadow-md flex items-center justify-center gap-2"
                                >
                                    <span className="material-symbols-outlined text-lg">arrow_forward</span>
                                    Data Extracted — Generate Template
                                </button>
                            </div>
                        )}
                    </div>

                    {/* Step 2: Template */}
                    <div className={`bg-white dark:bg-gray-900 rounded-xl border-2 transition-all duration-300 p-6 ${currentStep === 2 ? 'border-teal-300 dark:border-teal-700 shadow-lg shadow-teal-100 dark:shadow-teal-900/20' : currentStep > 2 ? 'border-gray-200 dark:border-gray-800 opacity-70' : 'border-gray-200 dark:border-gray-800 opacity-40'
                        }`}>
                        <div className="flex items-center gap-3 mb-4">
                            <div className="size-8 rounded-lg bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center">
                                <span className="material-symbols-outlined text-blue-600 text-lg">edit_note</span>
                            </div>
                            <h3 className="font-bold text-lg">Step 2: Generate Message Template</h3>
                            {currentStep > 2 && <span className="material-symbols-outlined text-green-500 ml-auto">check_circle</span>}
                        </div>
                        <p className="text-sm text-gray-500 mb-4">Based on the extracted data, the system generates a professional contact message template that will be sent via Telegram.</p>

                        {currentStep === 2 && generatingTemplate && (
                            <div className="flex items-center gap-3 p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg animate-pulse">
                                <span className="material-symbols-outlined text-blue-500 animate-spin">sync</span>
                                <span className="text-sm font-medium text-blue-700 dark:text-blue-300">Mistral AI is writing a persuasive message...</span>
                            </div>
                        )}

                        {currentStep >= 2 && templateMessage && !generatingTemplate && (
                            <div className="space-y-3">
                                <div className="bg-gray-50 dark:bg-gray-800 rounded-lg p-4 text-sm leading-relaxed whitespace-pre-wrap border border-gray-200 dark:border-gray-700 max-h-72 overflow-y-auto">
                                    <div dangerouslySetInnerHTML={{
                                        __html: templateMessage
                                            .replace(/</g, '&lt;')
                                            .replace(/>/g, '&gt;')
                                            .replace(/&lt;b&gt;/g, '<b>').replace(/&lt;\/b&gt;/g, '</b>')
                                            .replace(/&lt;i&gt;/g, '<i>').replace(/&lt;\/i&gt;/g, '</i>')
                                            .replace(/&lt;a href=&quot;([^&]*)&quot;&gt;/g, '<a href="$1" class="text-blue-500 underline" target="_blank">').replace(/&lt;\/a&gt;/g, '</a>')
                                    }} />
                                </div>
                                <textarea
                                    value={templateMessage}
                                    onChange={(e) => setTemplateMessage(e.target.value)}
                                    rows={6}
                                    className="w-full rounded-lg border border-gray-200 dark:border-gray-700 dark:bg-gray-800 p-3 text-xs font-mono focus:ring-2 focus:ring-teal-500"
                                    placeholder="Edit message template..."
                                />
                                {currentStep === 2 && (
                                    <button
                                        onClick={() => setCurrentStep(3)}
                                        className="w-full py-3 bg-teal-500 hover:bg-teal-600 text-white rounded-lg font-bold text-sm transition-colors shadow-md flex items-center justify-center gap-2"
                                    >
                                        <span className="material-symbols-outlined text-lg">arrow_forward</span>
                                        Template Ready — Proceed to Send
                                    </button>
                                )}
                            </div>
                        )}
                    </div>

                    {/* Step 3: Send */}
                    <div className={`bg-white dark:bg-gray-900 rounded-xl border-2 transition-all duration-300 p-6 ${currentStep === 3 ? 'border-teal-300 dark:border-teal-700 shadow-lg shadow-teal-100 dark:shadow-teal-900/20' : currentStep > 3 ? 'border-gray-200 dark:border-gray-800 opacity-70' : 'border-gray-200 dark:border-gray-800 opacity-40'
                        }`}>
                        <div className="flex items-center gap-3 mb-4">
                            <div className="size-8 rounded-lg bg-[#229ED9]/20 flex items-center justify-center">
                                <span className="material-symbols-outlined text-[#229ED9] text-lg">send</span>
                            </div>
                            <h3 className="font-bold text-lg">Step 3: Send via Telegram</h3>
                            {currentStep > 3 && <span className="material-symbols-outlined text-green-500 ml-auto">check_circle</span>}
                        </div>
                        <p className="text-sm text-gray-500 mb-4">Click the button below to send the generated message via Telegram bot. This simulates the automated contact delivery to your team channel.</p>

                        {currentStep >= 3 && (
                            <div className="space-y-3">
                                <div className="flex items-center gap-3 p-4 bg-[#229ED9]/10 rounded-lg border border-[#229ED9]/20">
                                    <div className="size-10 rounded-full bg-[#229ED9] flex items-center justify-center shrink-0">
                                        <svg className="size-5 text-white" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm4.64 6.8c-.15 1.58-.8 5.42-1.13 7.19-.14.75-.42 1-.68 1.03-.58.05-1.02-.38-1.58-.75-.88-.58-1.38-.94-2.23-1.5-.99-.65-.35-1.01.22-1.59.15-.15 2.71-2.48 2.76-2.69a.2.2 0 00-.05-.18c-.06-.05-.14-.03-.21-.02-.09.02-1.49.95-4.22 2.79-.4.27-.76.41-1.08.4-.36-.01-1.04-.2-1.55-.37-.63-.2-1.12-.31-1.08-.66.02-.18.27-.36.74-.55 2.92-1.27 4.86-2.11 5.83-2.51 2.78-1.16 3.35-1.36 3.73-1.36.08 0 .27.02.39.12.1.08.13.19.14.27-.01.06.01.24 0 .38z" /></svg>
                                    </div>
                                    <div>
                                        <p className="text-sm font-bold text-[#229ED9]">Telegram Bot</p>
                                        <p className="text-xs text-gray-500">Message will be delivered to your configured chat</p>
                                    </div>
                                </div>

                                {error && (
                                    <div className="p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg text-sm text-red-600 flex items-center gap-2">
                                        <span className="material-symbols-outlined text-lg">error</span> {error}
                                    </div>
                                )}

                                {currentStep === 3 && !sent && (
                                    <button
                                        onClick={handleSendTelegram}
                                        disabled={sending}
                                        className={`w-full py-4 rounded-xl font-bold text-sm transition-all shadow-lg flex items-center justify-center gap-2 ${sending
                                            ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                                            : 'bg-[#229ED9] hover:bg-[#1a8cbf] text-white'
                                            }`}
                                    >
                                        {sending ? (
                                            <>
                                                <span className="material-symbols-outlined text-lg animate-spin">sync</span>
                                                Sending via Telegram...
                                            </>
                                        ) : (
                                            <>
                                                <svg className="size-5" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm4.64 6.8c-.15 1.58-.8 5.42-1.13 7.19-.14.75-.42 1-.68 1.03-.58.05-1.02-.38-1.58-.75-.88-.58-1.38-.94-2.23-1.5-.99-.65-.35-1.01.22-1.59.15-.15 2.71-2.48 2.76-2.69a.2.2 0 00-.05-.18c-.06-.05-.14-.03-.21-.02-.09.02-1.49.95-4.22 2.79-.4.27-.76.41-1.08.4-.36-.01-1.04-.2-1.55-.37-.63-.2-1.12-.31-1.08-.66.02-.18.27-.36.74-.55 2.92-1.27 4.86-2.11 5.83-2.51 2.78-1.16 3.35-1.36 3.73-1.36.08 0 .27.02.39.12.1.08.13.19.14.27-.01.06.01.24 0 .38z" /></svg>
                                                Send Message via Telegram
                                            </>
                                        )}
                                    </button>
                                )}
                            </div>
                        )}
                    </div>

                    {/* Step 4: Success */}
                    {currentStep === 4 && (
                        <div className="bg-green-50 dark:bg-green-900/20 rounded-xl border-2 border-green-300 dark:border-green-700 p-8 text-center animate-[fadeIn_0.5s_ease-in]">
                            <div className="size-20 rounded-full bg-green-500 flex items-center justify-center mx-auto mb-4 shadow-lg shadow-green-200 dark:shadow-green-900/30">
                                <span className="material-symbols-outlined text-white text-4xl">check</span>
                            </div>
                            <h3 className="text-2xl font-black text-green-700 dark:text-green-400 mb-2">Message Sent Successfully!</h3>
                            <p className="text-sm text-green-600 dark:text-green-500 mb-6">The property lead has been delivered to your Telegram channel.</p>
                            <div className="flex items-center justify-center gap-3">
                                <Link
                                    to="/fotocasa"
                                    className="px-6 py-2.5 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg font-bold text-sm hover:bg-gray-50 transition-colors"
                                >
                                    ← Back to Fotocasa
                                </Link>
                                <button
                                    onClick={() => { setCurrentStep(1); setSent(false); setExtractedData(null); setTemplateMessage(''); }}
                                    className="px-6 py-2.5 bg-green-500 hover:bg-green-600 text-white rounded-lg font-bold text-sm transition-colors"
                                >
                                    Send Another
                                </button>
                            </div>
                        </div>
                    )}
                </div>

                {/* Right: Property Preview Sidebar */}
                <aside className="lg:col-span-2 lg:sticky lg:top-24 space-y-4">
                    <div className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-800 overflow-hidden">
                        <div
                            className="h-40 bg-cover bg-center"
                            style={{ backgroundImage: `url("${property.imageUrl}")` }}
                        />
                        <div className="p-4 space-y-3">
                            <h4 className="font-bold text-sm line-clamp-2">{property.title}</h4>
                            <div className="flex items-center gap-2 text-xs text-gray-500">
                                <span className="material-symbols-outlined text-sm">location_on</span>
                                {property.street || property.location || 'N/A'}
                            </div>
                            <div className="grid grid-cols-3 gap-2 text-center">
                                <div className="bg-gray-50 dark:bg-gray-800 rounded-lg p-2">
                                    <p className="text-xs text-gray-400">Price</p>
                                    <p className="text-sm font-bold text-blue-600">€{property.price.toLocaleString()}</p>
                                </div>
                                <div className="bg-gray-50 dark:bg-gray-800 rounded-lg p-2">
                                    <p className="text-xs text-gray-400">Size</p>
                                    <p className="text-sm font-bold">{property.sqft} m²</p>
                                </div>
                                <div className="bg-gray-50 dark:bg-gray-800 rounded-lg p-2">
                                    <p className="text-xs text-gray-400">Beds</p>
                                    <p className="text-sm font-bold">{property.beds}</p>
                                </div>
                            </div>
                            {property.phone && (
                                <div className="flex items-center gap-2 p-2 bg-green-50 dark:bg-green-900/20 rounded-lg text-sm">
                                    <span className="material-symbols-outlined text-green-600 text-lg">call</span>
                                    <span className="font-mono font-bold text-green-700 dark:text-green-400">{property.phone}</span>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* How It Works */}
                    <div className="bg-teal-50 dark:bg-teal-900/20 rounded-xl border border-teal-200 dark:border-teal-800 p-4">
                        <h5 className="text-xs font-bold text-teal-700 dark:text-teal-400 uppercase tracking-wider mb-3">How It Works</h5>
                        <div className="space-y-3 text-xs text-gray-600 dark:text-gray-400">
                            <div className="flex gap-2">
                                <span className="size-5 rounded-full bg-teal-500 text-white flex items-center justify-center text-[10px] font-bold shrink-0">1</span>
                                <p><b>Extract:</b> The system pulls all property details from the database — price, location, phone, description, etc.</p>
                            </div>
                            <div className="flex gap-2">
                                <span className="size-5 rounded-full bg-teal-500 text-white flex items-center justify-center text-[10px] font-bold shrink-0">2</span>
                                <p><b>Template:</b> An HTML message template is generated with the extracted data. You can edit it before sending.</p>
                            </div>
                            <div className="flex gap-2">
                                <span className="size-5 rounded-full bg-teal-500 text-white flex items-center justify-center text-[10px] font-bold shrink-0">3</span>
                                <p><b>Send:</b> The message is delivered via Telegram bot to your configured channel or user.</p>
                            </div>
                        </div>
                    </div>
                </aside>
            </div>
        </div>
    );
};

export default ContactLeadPage;
