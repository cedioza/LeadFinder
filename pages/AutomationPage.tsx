import React, { useState } from 'react';

interface TemplateComponent {
  type: 'BODY' | 'HEADER' | 'FOOTER' | 'BUTTONS';
  format?: 'TEXT' | 'IMAGE';
  text?: string;
  buttons?: any[];
}

interface TemplateRequest {
  name: string;
  language: string;
  category: string;
  components: TemplateComponent[];
}

import { useLeads } from '../App';

const AutomationPage: React.FC = () => {
  const { selectedPropertyIds, properties, clearSelection } = useLeads();
  const selectedProperties = properties.filter(p => selectedPropertyIds.includes(p.id));

  const [promptText, setPromptText] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [templateDraft, setTemplateDraft] = useState<TemplateRequest | null>(null);
  const [wabaId, setWabaId] = useState('');
  const [isCreating, setIsCreating] = useState(false);
  const [statusMessage, setStatusMessage] = useState<{ type: 'success' | 'error', text: string } | null>(null);

  const generateWithAI = async () => {
    if (!promptText.trim()) return;
    setIsGenerating(true);
    setStatusMessage(null);
    try {
      const res = await fetch('/api/whatsapp/generate-template', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ promptText })
      });
      const data = await res.json();
      if (data.success && data.data) {
        setTemplateDraft(data.data);
      } else {
        setStatusMessage({ type: 'error', text: data.error || 'Error al generar la plantilla. Revisa consola.' });
      }
    } catch (e) {
      setStatusMessage({ type: 'error', text: 'Error de red al conectar con el servidor.' });
    } finally {
      setIsGenerating(false);
    }
  };

  const createInYCloud = async () => {
    if (!templateDraft) return;
    setIsCreating(true);
    setStatusMessage(null);
    try {
      const res = await fetch('/api/whatsapp/templates', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ templateData: templateDraft, wabaId })
      });
      const data = await res.json();
      if (res.ok) {
        setStatusMessage({ type: 'success', text: '¡Plantilla creada con éxito en YCloud!' });
        setTemplateDraft(null);
        setPromptText('');
      } else {
        setStatusMessage({ type: 'error', text: `Error de YCloud: ${data.whatsappApiError?.message || data.error || 'Error desconocido'}` });
      }
    } catch (e) {
      setStatusMessage({ type: 'error', text: 'Error de red al conectar con el servidor.' });
    } finally {
      setIsCreating(false);
    }
  };

  const getComponent = (type: string) => templateDraft?.components.find(c => c.type === type);

  return (
    <div className="flex flex-col flex-1 px-8 py-6 gap-6 max-w-[1440px] mx-auto w-full">
      <div className="flex flex-wrap justify-between items-end gap-3 pb-2 border-b border-gray-200 dark:border-gray-800">
        <div className="flex flex-col gap-1">
          <h2 className="text-2xl font-black tracking-tight">Automatización de Mensajería</h2>
          <p className="text-gray-500 text-sm">Crea plantillas de WhatsApp con IA y gestiona el envío para tus leads.</p>
        </div>
        <div className="flex items-center gap-2">
            <input 
              placeholder="WABA ID (Opcional)"
              value={wabaId}
              onChange={e => setWabaId(e.target.value)}
              className="text-xs border border-gray-200 dark:border-gray-700 dark:bg-gray-800 rounded-lg px-2 py-1.5 focus:ring-primary w-40"
            />
        </div>
      </div>

      {statusMessage && (
        <div className={`p-4 rounded-xl flex items-center gap-2 text-sm border ${statusMessage.type === 'success' ? 'bg-green-50 text-green-700 border-green-200 dark:bg-green-900/10 dark:border-green-800' : 'bg-red-50 text-red-700 border-red-200 dark:bg-red-900/10 dark:border-red-800'}`}>
          <span className="material-symbols-outlined">{statusMessage.type === 'success' ? 'check_circle' : 'error'}</span>
          <span>{statusMessage.text}</span>
        </div>
      )}

      {selectedPropertyIds.length > 0 ? (
        <div className="flex flex-col gap-6">
          <div className="bg-gradient-to-r from-blue-600 to-indigo-700 p-6 rounded-2xl text-white flex justify-between items-center shadow-lg">
            <div>
              <h3 className="text-xl font-black">Envío Masivo con YCloud</h3>
              <p className="text-white/80 text-sm">Hay {selectedPropertyIds.length} leads preparados para contacto automatizado.</p>
            </div>
            <button onClick={clearSelection} className="px-4 py-2 bg-white/20 hover:bg-white/30 rounded-xl text-sm font-bold backdrop-blur-md transition-all">
              Cancelar Selección
            </button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-2xl p-6 flex flex-col gap-4">
              <h4 className="font-bold flex items-center gap-2">
                <span className="material-symbols-outlined text-gray-400">format_list_bulleted</span>
                Cola de Envío
              </h4>
              <div className="flex flex-col gap-3 max-h-[400px] overflow-y-auto pr-2">
                {selectedProperties.map(p => (
                  <div key={p.id} className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-800/50 rounded-xl border border-gray-200/50 dark:border-gray-700/50">
                    <div className="flex items-center gap-3">
                      <div className="size-10 rounded-lg bg-cover bg-center" style={{ backgroundImage: `url(${p.imageUrl})` }} />
                      <div>
                        <h5 className="text-sm font-bold truncate max-w-[200px]">{p.title}</h5>
                        <p className="text-[11px] text-gray-500">{p.price.toLocaleString()}€ · {p.location}</p>
                      </div>
                    </div>
                    <span className="text-xs px-2 py-1 bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-500 rounded-md font-bold">Pendiente</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-2xl p-6 flex flex-col gap-4 h-fit">
              <h4 className="font-bold">Acciones</h4>
              <p className="text-xs text-gray-500">Selecciona una plantilla de YCloud aprobada para disparar el envío masivo.</p>
              
              <select className="p-2.5 rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 text-sm">
                <option value="">-- Seleccionar Plantilla --</option>
                <option value="1">Plantilla Contacto Venta (Aprobada)</option>
                <option value="2">Plantilla Oferta Agresiva (Aprobada)</option>
              </select>

              <button
                disabled
                className="w-full py-3 bg-gradient-to-r from-gray-400 to-gray-400 text-white font-bold rounded-xl shadow-md cursor-not-allowed opacity-75 flex items-center justify-center gap-2 text-sm mt-4"
              >
                <span className="material-symbols-outlined">send</span> Disparar Envío Masivo (Desactivado)
              </button>
              <p className="text-[10px] text-gray-400 text-center">Este botón está desactivado por protección de despliegue según instrucciones.</p>
            </div>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Left: AI Generator */}
          <div className="bg-white dark:bg-gray-900 p-6 rounded-xl border border-gray-200 dark:border-gray-800 flex flex-col gap-4">
            <div className="flex items-center gap-2 mb-2">
              <span className="material-symbols-outlined text-primary">auto_awesome</span>
              <h3 className="text-lg font-bold">Generador con IA</h3>
            </div>
            <p className="text-xs text-gray-500">Describe el tipo de mensaje que quieres enviar al propietario o inquilino.</p>
            
            <textarea
              placeholder="Escribe la instrucción... ej: Plantilla de marketing para ofrecer servicios de venta de viviendas, tono amable y persuasivo, con enlace a web."
              value={promptText}
              onChange={e => setPromptText(e.target.value)}
              className="w-full h-32 p-3 rounded-xl border border-gray-200 dark:border-gray-700 dark:bg-gray-800 text-sm focus:ring-primary focus:border-primary"
            />

            <button
              onClick={generateWithAI}
              disabled={isGenerating || !promptText.trim()}
              className="w-full py-3 bg-gradient-to-r from-primary to-blue-600 hover:from-primary-dark hover:to-blue-700 text-white font-bold rounded-xl shadow-lg active:scale-95 transition-all text-sm disabled:opacity-50 flex items-center justify-center gap-2"
            >
              {isGenerating ? (
                <><span className="material-symbols-outlined animate-spin text-lg">sync</span> Analizando y Generando...</>
              ) : (
                <><span className="material-symbols-outlined">bolt</span> Generar Estructura YCloud</>
              )}
            </button>
          </div>

          {/* Right: Live Preview */}
          <div className="flex flex-col gap-4">
            <div className="bg-gray-50 dark:bg-gray-950 p-6 rounded-xl border-2 border-dashed border-gray-200 dark:border-gray-800 flex-1 flex flex-col items-center justify-center">
              {!templateDraft ? (
                <div className="text-center text-gray-400">
                  <span className="material-symbols-outlined text-4xl mb-2">add_to_photos</span>
                  <p className="text-sm">Genera una plantilla para ver la preview.</p>
                </div>
              ) : (
                <div className="w-full max-w-sm">
                  <div className="flex justify-between items-center mb-4 bg-white dark:bg-gray-900 p-3 rounded-lg border border-gray-200 dark:border-gray-800">
                    <div>
                      <span className="text-xs font-bold text-gray-400">Preview</span>
                      <h4 className="text-sm font-black">{templateDraft.name}</h4>
                    </div>
                    <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-blue-100 text-blue-700 uppercase">
                      {templateDraft.category}
                    </span >
                  </div>

                  {/* WhatsApp Chat Bubble */}
                  <div className="bg-[#E2F6C8] dark:bg-[#0b141a] p-3 rounded-b-xl rounded-e-xl shadow-md border border-[#cbe1b0] dark:border-gray-800 max-w-[320px] relative text-gray-800 dark:text-gray-200">
                    {getComponent('HEADER') && (
                      <div className="font-bold text-xs mb-1 text-gray-900 dark:text-gray-100 border-b border-[#cbe1b0] dark:border-gray-800 pb-1">
                        {getComponent('HEADER')?.text}
                      </div>
                    )}
                    <div className="text-sm whitespace-pre-wrap">
                      {getComponent('BODY')?.text}
                    </div>
                    <div className="text-[10px] text-gray-500 text-right mt-1">
                      {new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </div>
                  </div>

                  {/* Buttons list below bubble */}
                  {getComponent('BUTTONS') && (
                    <div className="mt-2 flex flex-col gap-1 w-full max-w-[320px]">
                      {getComponent('BUTTONS')?.buttons?.map((btn, i) => (
                        <div key={i} className="bg-white dark:bg-gray-900 py-2 text-center rounded-lg border border-gray-200 dark:border-gray-800 text-sm font-bold text-blue-500 flex items-center justify-center gap-1 shadow-sm">
                          <span className="material-symbols-outlined text-sm">{btn.type === 'URL' ? 'link' : 'call'}</span>
                          {btn.text}
                        </div>
                      ))}
                    </div>
                  )}

                  <button
                    onClick={createInYCloud}
                    disabled={isCreating}
                    className="w-full mt-6 py-3 bg-gradient-to-r from-green-500 to-teal-500 hover:from-green-600 hover:to-teal-600 text-white font-bold rounded-xl shadow-lg active:scale-95 transition-all text-sm disabled:opacity-50 flex items-center justify-center gap-2"
                  >
                    {isCreating ? (
                      <><span className="material-symbols-outlined animate-spin text-lg">sync</span> Enviando a YCloud...</>
                    ) : (
                      <><span className="material-symbols-outlined">cloud_upload</span> Crear en YCloud</>
                    )}
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AutomationPage;
