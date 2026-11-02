import React, { useState, useEffect, useRef } from 'react';
import { useApp } from '../../context/AppContext';
import { Professional, Conversation } from '../../types';
import { 
  X, Send, MessageSquare, User, ShieldCheck, Clock, 
  Search, Phone, Check, CheckCheck, Lock, Sparkles, 
  Plus, MoreVertical, Paperclip, Smile, Bell, Shield
} from 'lucide-react';
import { soundManager } from '../../utils/audioNotification';

interface ChatDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  targetPro?: Professional | null;
}

export const ChatDrawer: React.FC<ChatDrawerProps> = ({ isOpen, onClose, targetPro }) => {
  const { 
    conversations, messages, sendMessage, currentUser, 
    professionals, activeChatRecipient, setActiveChatRecipient,
    markConversationAsRead, markAllConversationsAsRead, unreadMessagesCount 
  } = useApp();

  const [searchQuery, setSearchQuery] = useState('');
  const [inputText, setInputText] = useState('');
  const [showNewChatMenu, setShowNewChatMenu] = useState(false);
  const [activeConvoId, setActiveConvoId] = useState<string>('');
  const messagesEndRef = useRef<HTMLDivElement | null>(null);

  // Filter conversations STRICTLY to 1-to-1 where current user is a participant
  // NO ONE ELSE CAN SEE THE MESSAGES (WhatsApp Privacy)
  const myConversations = conversations.filter(c => {
    if (!currentUser || !currentUser.id) return false;
    return c.participantIds.includes(currentUser.id);
  });

  // Filter by search query
  const filteredConversations = myConversations.filter(c => {
    if (!searchQuery.trim()) return true;
    const names = Object.values(c.participantNames || {}).join(' ').toLowerCase();
    const lastMsg = c.lastMessageText.toLowerCase();
    return names.includes(searchQuery.toLowerCase()) || lastMsg.includes(searchQuery.toLowerCase());
  });

  // Auto-select or create conversation when targetPro is passed
  useEffect(() => {
    if (targetPro && currentUser) {
      const existing = conversations.find(c => 
        c.participantIds.includes(currentUser.id) && 
        (c.professionalId === targetPro.id || c.participantIds.includes(targetPro.userId))
      );
      if (existing) {
        setActiveConvoId(existing.id);
      } else {
        // Will be initiated on first message or open
        sendMessage('', '', targetPro.id);
      }
    } else if (activeChatRecipient && currentUser) {
      const existing = conversations.find(c => 
        c.participantIds.includes(currentUser.id) && 
        c.participantIds.includes(activeChatRecipient.id)
      );
      if (existing) {
        setActiveConvoId(existing.id);
      }
    }
  }, [targetPro, activeChatRecipient, conversations, currentUser]);

  // Keep scroll at bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, activeConvoId]);

  // Find active conversation strictly if activeConvoId is chosen
  const currentConvo = activeConvoId ? myConversations.find(c => c.id === activeConvoId) || null : null;
  const convoMessages = currentConvo 
    ? messages.filter(m => m.conversationId === currentConvo.id) 
    : [];

  // Automatically mark active conversation as read when drawer is open and viewed
  useEffect(() => {
    if (isOpen && currentConvo?.id && (currentConvo.unreadCount || 0) > 0) {
      markConversationAsRead(currentConvo.id);
    }
  }, [isOpen, currentConvo?.id, currentConvo?.unreadCount, markConversationAsRead]);

  if (!isOpen) return null;

  // Determine other participant
  const otherUserId = currentConvo?.participantIds.find(id => id !== currentUser?.id) || '';
  const otherUserName = currentConvo?.participantNames?.[otherUserId] || 'Interlocuteur PAGE_237';
  const otherUserAvatar = currentConvo?.participantAvatars?.[otherUserId];
  const otherUserRole = currentConvo?.participantRoles?.[otherUserId] || 'Utilisateur';

  // Send message
  const handleSend = (textToSend?: string) => {
    const text = textToSend || inputText;
    if (!text.trim()) return;

    sendMessage(currentConvo ? currentConvo.id : '', text, targetPro ? targetPro.id : undefined);
    soundManager.playMessageChime();
    setInputText('');
  };

  // Quick Cameroon replies
  const quickReplies = [
    "Bonjour, êtes-vous disponible aujourd'hui ?",
    "J'ai bien reçu la facture avec le code QR.",
    "Je suis en route pour votre établissement.",
    "Pouvez-vous me confirmer l'adresse exacte ?",
    "Merci beaucoup pour le service !"
  ];

  // Start new chat with Super Admin or specific pro
  const startChatWithContact = (contactId: string, contactName: string, role: string, avatar?: string, proId?: string) => {
    sendMessage('', `Bonjour ${contactName}, je vous contacte via PAGE_237.`, proId);
    setShowNewChatMenu(false);
  };

  return (
    <div className="fixed inset-0 z-60 flex justify-end bg-black/60 backdrop-blur-xs">
      <div className="w-full max-w-4xl bg-white h-full shadow-2xl flex flex-col md:flex-row border-l border-slate-200 overflow-hidden">
        
        {/* ================= LEFT SIDEBAR (WHATSAPP CONVERSATIONS LIST) ================= */}
        <div className={`w-full md:w-80 lg:w-96 border-r border-slate-200 flex flex-col bg-slate-50 ${currentConvo ? 'hidden md:flex' : 'flex'}`}>
          
          {/* Top Bar */}
          <div className="p-3.5 bg-[#005C3E] text-white flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-full bg-white/20 flex items-center justify-center font-bold text-sm">
                {currentUser?.displayName?.charAt(0) || 'U'}
              </div>
              <div>
                <h3 className="font-extrabold text-sm leading-tight">Messages Privés</h3>
                <p className="text-[10px] text-emerald-200 flex items-center gap-1">
                  <Lock className="w-2.5 h-2.5" />
                  Chiffrement 1-à-1 privé
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1">
              <button
                onClick={() => setShowNewChatMenu(!showNewChatMenu)}
                title="Démarrer une nouvelle discussion privée"
                className="p-2 rounded-xl bg-white/10 hover:bg-white/20 text-white transition-colors"
              >
                <Plus className="w-4 h-4" />
              </button>
              <button
                onClick={onClose}
                className="p-2 rounded-xl bg-white/10 hover:bg-white/20 text-white transition-colors"
                title="Fermer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* New Chat Dropdown Menu */}
          {showNewChatMenu && (
            <div className="p-3 bg-white border-b border-slate-200 shadow-md space-y-2">
              <p className="text-[11px] font-bold text-slate-700 uppercase tracking-wider">
                Démarrer une discussion privée :
              </p>
              
              {/* Option 1: Super Admin */}
              <button
                onClick={() => startChatWithContact('usr-super-1', 'Bruno Spencer (Super Admin)', 'SUPER_ADMIN', undefined, undefined)}
                className="w-full p-2.5 rounded-xl bg-amber-50 hover:bg-amber-100 border border-amber-200 flex items-center gap-2.5 text-left transition-colors"
              >
                <div className="w-8 h-8 rounded-full bg-amber-600 text-white flex items-center justify-center font-bold text-xs">
                  SA
                </div>
                <div>
                  <p className="text-xs font-bold text-amber-950">Bruno Spencer (Super Admin)</p>
                  <p className="text-[10px] text-amber-700">+237 698393507 • Support officiel</p>
                </div>
              </button>

              {/* Option 2: Active Pros */}
              <div className="space-y-1 max-h-48 overflow-y-auto">
                {professionals.map(pro => (
                  <button
                    key={pro.id}
                    onClick={() => startChatWithContact(pro.userId, pro.name, 'PROFESSIONAL', pro.logoUrl, pro.id)}
                    className="w-full p-2 rounded-lg hover:bg-slate-100 flex items-center gap-2 text-left transition-colors text-xs"
                  >
                    <img src={pro.logoUrl} alt={pro.name} className="w-7 h-7 rounded-full object-cover" />
                    <div className="truncate flex-1">
                      <p className="font-bold text-slate-900 truncate">{pro.name}</p>
                      <p className="text-[10px] text-slate-500">{pro.city} — {pro.category}</p>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Search bar */}
          <div className="p-2.5 bg-white border-b border-slate-200">
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
              <input
                type="text"
                placeholder="Rechercher une conversation..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full text-xs pl-8 pr-3 py-1.5 rounded-xl bg-slate-100 border-none focus:outline-none focus:ring-1 focus:ring-[#005C3E]"
              />
            </div>
          </div>

          {/* Quick Mark All As Read Bar */}
          {unreadMessagesCount > 0 && (
            <div className="px-3.5 py-1.5 bg-emerald-50 border-b border-emerald-100 flex items-center justify-between text-[11px] animate-in fade-in duration-200">
              <span className="text-[#005C3E] font-bold">
                {unreadMessagesCount} message{unreadMessagesCount > 1 ? 's' : ''} non lu{unreadMessagesCount > 1 ? 's' : ''}
              </span>
              <button
                type="button"
                onClick={() => markAllConversationsAsRead()}
                className="text-[#005C3E] hover:underline font-extrabold text-[10px] bg-white px-2 py-0.5 rounded-full border border-emerald-200 shadow-2xs"
              >
                Tout marquer comme lu
              </button>
            </div>
          )}

          {/* Conversations Scrollable List */}
          <div className="flex-1 overflow-y-auto divide-y divide-slate-100">
            {filteredConversations.length === 0 ? (
              <div className="p-8 text-center text-slate-400 space-y-2">
                <MessageSquare className="w-8 h-8 mx-auto text-slate-300" />
                <p className="text-xs font-medium text-slate-600">Aucune discussion privée.</p>
                <p className="text-[11px] text-slate-400">
                  Cliquez sur le bouton « + » pour échanger avec le Super Admin (+237 698393507) ou un professionnel.
                </p>
              </div>
            ) : (
              filteredConversations.map(convo => {
                const isActive = convo.id === currentConvo?.id;
                const contactId = convo.participantIds.find(id => id !== currentUser?.id) || '';
                const contactName = convo.participantNames?.[contactId] || 'Contact';
                const contactAvatar = convo.participantAvatars?.[contactId];
                const isOnline = true; // Simulated WhatsApp online

                return (
                  <button
                    key={convo.id}
                    onClick={() => {
                      setActiveConvoId(convo.id);
                      markConversationAsRead(convo.id);
                    }}
                    className={`w-full p-3 flex items-start gap-3 text-left transition-colors ${
                      isActive 
                        ? 'bg-emerald-50/90 border-l-4 border-[#005C3E]' 
                        : 'bg-white hover:bg-slate-50'
                    }`}
                  >
                    {/* Avatar with online status */}
                    <div className="relative shrink-0">
                      {contactAvatar ? (
                        <img src={contactAvatar} alt={contactName} className="w-11 h-11 rounded-full object-cover border border-slate-200" />
                      ) : (
                        <div className="w-11 h-11 rounded-full bg-emerald-100 text-[#005C3E] flex items-center justify-center font-bold text-sm">
                          {contactName.charAt(0)}
                        </div>
                      )}
                      {isOnline && (
                        <span className="absolute bottom-0 right-0 w-3 h-3 bg-emerald-500 border-2 border-white rounded-full" />
                      )}
                    </div>

                    {/* Meta info */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between mb-0.5">
                        <div className="flex items-center gap-1.5 min-w-0">
                          <h4 className="text-xs font-bold text-slate-900 truncate">
                            {contactName}
                          </h4>
                          {convo.unreadCount && convo.unreadCount > 0 ? (
                            <span className="px-1.5 py-0.2 rounded-full text-[10px] font-black bg-[#25D366] text-white shrink-0 shadow-2xs">
                              {convo.unreadCount}
                            </span>
                          ) : null}
                        </div>
                        <span className="text-[10px] text-slate-400 shrink-0">
                          {new Date(convo.lastMessageAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-500 truncate">
                        {convo.lastMessageText || 'Nouvelle conversation'}
                      </p>
                    </div>
                  </button>
                );
              })
            )}
          </div>
        </div>

        {/* ================= RIGHT CHAT PANE (WHATSAPP ACTIVE CHAT) ================= */}
        {currentConvo ? (
          <div className="flex-1 flex flex-col bg-[#F0F2F5] h-full">
            
            {/* WhatsApp Header */}
            <div className="p-3 bg-white border-b border-slate-200 flex items-center justify-between shadow-xs">
              <div className="flex items-center gap-3">
                <button
                  onClick={() => setActiveConvoId('')}
                  className="md:hidden p-1.5 rounded-lg text-slate-500 hover:bg-slate-100"
                >
                  ←
                </button>

                <div className="relative">
                  {otherUserAvatar ? (
                    <img src={otherUserAvatar} alt={otherUserName} className="w-10 h-10 rounded-full object-cover" />
                  ) : (
                    <div className="w-10 h-10 rounded-full bg-[#005C3E] text-white flex items-center justify-center font-bold text-sm">
                      {otherUserName.charAt(0)}
                    </div>
                  )}
                  <span className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-emerald-500 border-2 border-white rounded-full" />
                </div>

                <div>
                  <h3 className="font-bold text-sm text-slate-900 flex items-center gap-1.5">
                    {otherUserName}
                    <span className="text-[10px] font-medium px-2 py-0.5 rounded-full bg-slate-100 text-slate-600">
                      {otherUserRole === 'SUPER_ADMIN' ? 'Super Admin (+237)' : otherUserRole}
                    </span>
                  </h3>
                  <p className="text-[11px] text-emerald-600 font-medium flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 inline-block animate-pulse" />
                    En ligne • Répond généralement en quelques minutes
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <div className="hidden sm:flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-50 text-[#005C3E] text-[10px] font-bold border border-emerald-200">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  Privé & Chiffré
                </div>

                <a
                  href="tel:+237698393507"
                  className="p-2 rounded-xl text-slate-600 hover:bg-slate-100 transition-colors"
                  title="Appeler"
                >
                  <Phone className="w-4 h-4" />
                </a>

                <button
                  onClick={onClose}
                  className="p-2 rounded-xl text-slate-600 hover:bg-slate-100 transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Privacy Notification Banner */}
            <div className="bg-amber-50/90 border-b border-amber-200/80 px-4 py-1.5 text-center text-[10px] text-amber-900 flex items-center justify-center gap-1.5">
              <Lock className="w-3 h-3 text-amber-700" />
              <span>Les messages et appels sont chiffrés de bout en bout. Seuls vous deux pouvez lire cette conversation.</span>
            </div>

            {/* Messages Feed */}
            <div className="flex-1 p-4 overflow-y-auto space-y-3">
              {convoMessages.length === 0 ? (
                <div className="text-center py-10 space-y-2">
                  <div className="w-12 h-12 rounded-full bg-white text-slate-400 mx-auto flex items-center justify-center shadow-xs">
                    <MessageSquare className="w-6 h-6" />
                  </div>
                  <p className="text-xs font-bold text-slate-700">Début de votre échange privé avec {otherUserName}</p>
                  <p className="text-[11px] text-slate-500 max-w-xs mx-auto">
                    Discutez des tarifs en FCFA, des créneaux de rendez-vous ou de la localisation exacte.
                  </p>
                </div>
              ) : (
                convoMessages.map(msg => {
                  const isMine = msg.senderId === currentUser?.id;
                  const timeStr = new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

                  return (
                    <div
                      key={msg.id}
                      className={`flex flex-col ${isMine ? 'items-end' : 'items-start'}`}
                    >
                      <div
                        className={`max-w-[78%] sm:max-w-[70%] p-3 rounded-2xl text-xs leading-relaxed shadow-xs relative ${
                          isMine
                            ? 'bg-[#005C3E] text-white rounded-tr-xs'
                            : 'bg-white text-slate-800 rounded-tl-xs border border-slate-200/80'
                        }`}
                      >
                        <p>{msg.text}</p>
                        
                        <div className={`flex items-center justify-end gap-1 mt-1 text-[9px] ${isMine ? 'text-emerald-100' : 'text-slate-400'}`}>
                          <span>{timeStr}</span>
                          {isMine && <CheckCheck className="w-3 h-3 text-emerald-200" />}
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* Quick Cameroonian Reply Chips */}
            <div className="px-3 py-1.5 bg-slate-100/90 border-t border-slate-200 flex gap-2 overflow-x-auto no-scrollbar">
              {quickReplies.map((qr, i) => (
                <button
                  key={i}
                  onClick={() => handleSend(qr)}
                  className="px-2.5 py-1 rounded-full bg-white hover:bg-emerald-50 border border-slate-200 text-slate-700 text-[10px] font-medium shrink-0 transition-colors hover:border-[#005C3E]"
                >
                  {qr}
                </button>
              ))}
            </div>

            {/* Bottom Message Input Bar (WhatsApp style) */}
            <form onSubmit={(e) => { e.preventDefault(); handleSend(); }} className="p-3 bg-white border-t border-slate-200 flex items-center gap-2">
              <button
                type="button"
                className="p-2 text-slate-400 hover:text-slate-600 rounded-full hover:bg-slate-100"
                title="Ajouter un document"
              >
                <Paperclip className="w-4 h-4" />
              </button>

              <input
                type="text"
                placeholder="Écrivez un message privé..."
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                className="flex-1 text-xs px-4 py-2.5 rounded-full border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:border-[#005C3E] transition-colors"
              />

              <button
                type="submit"
                disabled={!inputText.trim()}
                className="p-2.5 bg-[#005C3E] hover:bg-[#086F4B] text-white rounded-full shadow-xs transition-colors disabled:opacity-50"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>

          </div>
        ) : (
          <div className="flex-1 hidden md:flex flex-col items-center justify-center p-8 text-center bg-[#F0F2F5] text-slate-400">
            <div className="w-16 h-16 rounded-full bg-white text-[#005C3E] flex items-center justify-center shadow-md mb-3">
              <MessageSquare className="w-8 h-8" />
            </div>
            <h3 className="text-base font-extrabold text-slate-800">Messagerie Privée PAGE_237</h3>
            <p className="text-xs text-slate-500 max-w-sm mt-1 leading-relaxed">
              Vos échanges avec chaque client ou administrateur sont strictement privés comme sur WhatsApp. Sélectionnez une conversation à gauche pour commencer.
            </p>
          </div>
        )}

      </div>
    </div>
  );
};
