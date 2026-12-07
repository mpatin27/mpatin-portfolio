import { useEffect, useState } from 'react';
import { supabase } from '../supabaseClient';
import PDFModal from '../components/PDFModal';
import PageTransition from '../components/PageTransition';
import { motion } from 'framer-motion';
import QRCode from 'qrcode';

const FormattedText = ({ text }) => {
  if (!text) return null;
  const lines = text.split('\n');

  return (
    <div className="text-slate-400 text-xs lg:text-sm leading-relaxed space-y-2 mt-2">
      {lines.map((line, i) => {
        const trimmed = line.trim();
        if (!trimmed) return null;

        if (trimmed.startsWith('-*')) {
          return (
            <div key={i} className="flex items-start gap-2 ml-5">
              <div className="w-1.5 h-1.5 rounded-full border border-green-500 mt-1.5 flex-shrink-0 bg-transparent"></div>
              <span className="flex-1">{trimmed.substring(2).trim()}</span>
            </div>
          );
        }

        if (trimmed.startsWith('-')) {
          return (
            <div key={i} className="flex items-start gap-2">
              <div className="w-1.5 h-1.5 rounded-full bg-green-500 mt-1.5 flex-shrink-0"></div>
              <span className="flex-1">{trimmed.substring(1).trim()}</span>
            </div>
          );
        }

        return <p key={i} className={i !== 0 ? 'mt-2' : ''}>{trimmed}</p>;
      })}
    </div>
  );
};

export default function CV() {
  const [profile, setProfile] = useState(null);
  const [cvItems, setCvItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [qrCodeData, setQrCodeData] = useState('');

  const PORTFOLIO_URL = "https://mpatin-portfolio.vercel.app";

  const calculateAge = (birthDateString) => {
    if (!birthDateString) return 0;
    const today = new Date();
    const birthDate = new Date(birthDateString);
    let age = today.getFullYear() - birthDate.getFullYear();
    const m = today.getMonth() - birthDate.getMonth();
    if (m < 0 || (m === 0 && today.getDate() < birthDate.getDate())) age--;
    return age;
  };

  const getStatusColor = (status) => {
    if (!status) return 'bg-slate-500';
    const s = status.toLowerCase();
    if (s.includes('open')) return 'bg-green-500 shadow-[0_0_10px_rgba(34,197,94,0.5)]';
    if (s.includes('poste')) return 'bg-red-500';
    if (s.includes('freelance')) return 'bg-purple-500';
    if (s.includes('écoute')) return 'bg-orange-500';
    return 'bg-blue-500';
  };

  useEffect(() => {
    const fetchData = async () => {
      const { data: pData } = await supabase.from('profile').select('*').single();
      if (pData) setProfile(pData);

      const { data: cData } = await supabase.from('cv_items').select('*').order('start_date', { ascending: false });
      if (cData) setCvItems(cData);

      try {
        const url = await QRCode.toDataURL(PORTFOLIO_URL, { margin: 1, color: { dark: '#111827', light: '#00000000' } });
        setQrCodeData(url);
      } catch (err) { console.error("Erreur QR Code:", err); }

      setLoading(false);
    };
    fetchData();
  }, []);

  const experiences = cvItems.filter(item => item.category === 'experience');
  const formations = cvItems.filter(item => item.category === 'formation');
  const age = calculateAge(profile?.birth_date);

  const IconEye = () => (<svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" /></svg>);

  return (
    <PageTransition>
      <div className="max-w-[1400px] mx-auto px-4 py-12 font-mono">
        <div className="mb-10 border-b border-slate-800 pb-4">
          <p className="text-green-500 mb-2">root@matheo:~/cv # <span className="text-white">./display_profile.sh --full</span></p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-6 xl:gap-8">

          <div className="lg:col-span-3">
            <div className="bg-slate-900 border border-slate-700 rounded p-6 shadow-lg h-max flex flex-col">
              <h3 className="text-blue-400 font-bold border-b border-slate-700 pb-2 mb-6 text-sm truncate">&gt; IDENTITY_CARD</h3>

              {loading ? <p className="text-slate-500 animate-pulse text-sm">Scanning...</p> : (
                <div className="flex flex-col items-center flex-grow w-full">
                  {profile?.avatar_url && (
                    <div className="flex-shrink-0 mb-6">
                      <div className="relative">
                        <div className="absolute inset-0 bg-green-500 blur-md opacity-20 rounded-full"></div>
                        <img src={profile.avatar_url} alt="Profil" className="relative w-30 h-30 object-cover rounded-full border-4 border-slate-800 shadow-2xl" />
                      </div>
                    </div>
                  )}

                  <ul className="space-y-4 text-sm text-slate-300 w-full text-left break-words">
                    <li>
                      <span className="text-slate-500 block text-[10px] uppercase mb-1">Name / Role</span>
                      <span className="text-white font-bold text-lg leading-tight">{profile?.full_name}</span>
                      <div className="text-green-400 text-xs mt-1">{profile?.role}</div>
                    </li>

                    <li className="grid grid-cols-1 gap-2">
                      <div><span className="text-slate-500 block text-[10px] uppercase mb-1">Age</span><span className="text-xs">{age} ans</span></div>
                      <div><span className="text-slate-500 block text-[10px] uppercase mb-1">Loc</span><span className="text-xs">{profile?.location}</span></div>
                    </li>

                    {profile?.email && (
                      <li>
                        <span className="text-slate-500 block text-[10px] uppercase mb-1">Email</span>
                        <a href={`mailto:${profile.email}`} className="text-xs hover:text-white transition-colors">{profile.email}</a>
                      </li>
                    )}

                    {profile?.phone && (
                      <li>
                        <span className="text-slate-500 block text-[10px] uppercase mb-1">Phone</span>
                        <span className="text-xs">{profile.phone}</span>
                      </li>
                    )}

                    {profile?.driving_license && (
                      <li>
                        <span className="text-slate-500 block text-[10px] uppercase mb-1">Permis</span>
                        <span className="text-xs">{profile.driving_license}</span>
                      </li>
                    )}

                    <li>
                      <span className="text-slate-500 block text-[10px] uppercase mb-1">LinkedIn</span>
                      <a href="https://linkedin.com/in/matheo-patin" target="_blank" rel="noopener noreferrer" className="text-blue-400 text-xs hover:text-blue-300 transition-colors">
                        in/matheo-patin
                      </a>
                    </li>

                    <li>
                      <span className="text-slate-500 block text-[10px] uppercase mb-1">Status</span>
                      <div className="flex items-center gap-2">
                        <span className={`inline-block w-2 h-2 rounded-full ${getStatusColor(profile?.status)} animate-pulse`}></span>
                        <span className="text-xs">{profile?.status}</span>
                      </div>
                    </li>


                    {profile?.languages && profile.languages.length > 0 && (
                      <div className="mb-6 w-full mt-6 pt-4 border-t border-slate-800">
                        <h4 className="text-slate-500 text-[10px] uppercase mb-2">Langues</h4>
                        <div className="flex flex-wrap gap-2">
                          {profile.languages.map((l, i) => <span key={i} className="text-slate-300 text-[10px] border border-slate-700 px-2 py-1 rounded">{l}</span>)}
                        </div>
                      </div>
                    )}

                    {/* QUALITÉS (Soft Skills) */}
                  {profile?.soft_skills && profile.soft_skills.length > 0 && (
                    <div className="mb-6 pt-6 border-t border-slate-800">
                      <h4 className="text-slate-500 text-[10px] uppercase mb-3">Personnalité</h4>
                      <ul className="space-y-2">
                        {profile.soft_skills.map((q, i) => (
                          <li key={i} className="text-slate-300 text-[11px] flex items-start gap-2 leading-tight">
                            <span className="text-blue-500 mt-0.5">✓</span>
                            <span>{q}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                    {/* --- NOUVEAU : CENTRES D'INTÉRÊTS COMME LES CERTIFS --- */}
                    {profile?.interests && profile.interests.length > 0 && (
                      <div className="mb-6 pt-6 border-t border-slate-800">
                        <h4 className="text-slate-500 text-[10px] uppercase mb-3">Centres d'intérêts</h4>
                        <ul className="space-y-2">
                          {profile.interests.map((interest, i) => (
                            <li key={i} className="text-slate-300 text-[11px] flex items-start gap-2 leading-tight">
                              <span className="text-blue-500 mt-0.5">°</span>
                              <span>{interest}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </ul>
                </div>
              )}
            </div>
          </div>

          <div className="lg:col-span-3">
            <div className="bg-slate-900 border border-slate-700 rounded p-6 shadow-lg h-max flex flex-col">
              <h3 className="text-purple-400 font-bold border-b border-slate-700 pb-2 mb-6 text-sm truncate">&gt; TECH_SPECS</h3>

              <div className="mt-auto pb-4">
                <h4 className="text-slate-500 text-[10px] uppercase mb-3">Export Options</h4>
                {!loading && profile ? (
                  <button onClick={() => setIsModalOpen(true)} className="w-full bg-green-900/10 border border-green-900/30 hover:bg-green-600 hover:text-black hover:border-green-500 text-green-500 font-bold text-[10px] py-3 rounded transition-all uppercase tracking-widest flex justify-center items-center gap-2 group">
                    <IconEye /><span>PRINT PDF</span>
                  </button>
                ) : (
                  <button disabled className="w-full bg-slate-800 text-slate-500 font-bold text-[10px] py-3 rounded uppercase border border-slate-700">LOADING...</button>
                )}
              </div>

              {loading ? <p className="text-slate-500 animate-pulse text-sm">Loading modules...</p> : (
                <div className="flex flex-col flex-grow">

                  {/* CERTIFICATIONS */}
                  {profile?.certifications && profile.certifications.length > 0 && (
                    <div className="mb-6 pt-6 border-t border-slate-800">
                      <h4 className="text-slate-500 text-[10px] uppercase mb-3">Diplômes / Certifs</h4>
                      <ul className="space-y-2">
                        {profile.certifications.map((certStr, i) => {
                          const parts = certStr.split('|');
                          const hasDate = parts.length > 1;
                          const title = hasDate ? parts[1] : certStr;
                          const year = hasDate && parts[0] !== '0000-00-00' ? parts[0].substring(0, 4) : '';

                          return (
                            <li key={i} className="text-slate-300 text-[11px] flex items-start gap-2 leading-tight">
                              <span className="text-blue-500 mt-0.5">✓</span>
                              <span>{year && <span className="text-blue-400 font-bold mr-1">[{year}]</span>}{title}</span>
                            </li>
                          )
                        })}
                      </ul>
                    </div>
                  )}

                  {/* HARD SKILLS */}
                  {profile?.hard_skills && profile.hard_skills.length > 0 && (
                    <div className="mb-6 pt-6 border-t border-slate-800">
                      <h4 className="text-slate-500 text-[10px] uppercase mb-4">Hard Skills & Outils</h4>
                      <div className="space-y-4">
                        {profile.hard_skills.map((skillStr, i) => {
                          const [cat, items] = skillStr.includes('|') ? skillStr.split('|') : ['Général', skillStr];
                          const itemsArray = items.split(',').map(s => s.trim());

                          return (
                            <div key={i}>
                              <div className="text-[9px] text-blue-400 font-bold uppercase mb-2 bg-blue-900/20 inline-block px-2 py-0.5 rounded border border-blue-900/30">
                                {cat}
                              </div>
                              <div className="flex flex-wrap gap-1.5">
                                {itemsArray.map((item, j) => (
                                  <span key={j} className="bg-slate-800 text-slate-300 text-[10px] px-2 py-1 rounded border border-slate-700">
                                    {item}
                                  </span>
                                ))}
                              </div>
                            </div>
                          )
                        })}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>

          <div className="md:col-span-2 lg:col-span-6 space-y-12">

            <div>
              <h2 className="text-2xl font-bold text-white mb-8 flex items-center gap-3"><span className="text-blue-500 text-3xl">#</span> WORK_EXPERIENCE</h2>
              <div className="space-y-6 border-l-2 border-slate-800 pl-6 ml-3">
                {experiences.map((exp, index) => (
                  <motion.div key={exp.id} className="relative group" initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: index * 0.1 }}>
                    <div className="absolute -left-[33px] top-1 h-4 w-4 rounded-full bg-slate-900 border-4 border-slate-700 group-hover:border-blue-500 transition-colors"></div>
                    <div className="bg-slate-900/50 p-5 lg:p-6 rounded-lg border border-slate-800 hover:border-blue-500/50 hover:bg-slate-900 transition-all duration-300">
                      <div className="flex flex-col sm:flex-row sm:justify-between sm:items-start mb-2 gap-2">
                        <h3 className="text-lg lg:text-xl font-bold text-white">{exp.title}</h3>
                        <span className={`text-[10px] lg:text-xs font-bold px-3 py-1 rounded-full border whitespace-nowrap w-fit ${exp.date_range.toLowerCase().includes('maintenant') ? 'bg-green-500/20 text-green-400 border-green-500/50 shadow-[0_0_10px_rgba(34,197,94,0.3)]' : 'text-blue-300 bg-blue-900/20 border-blue-900/30'}`}>
                          {exp.date_range}
                        </span>
                      </div>
                      <div className="flex items-center gap-2 text-blue-400 text-xs lg:text-sm mb-4 font-bold">
                        <span>@ {exp.place}</span>
                      </div>
                      <FormattedText text={exp.description} />
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>

            <div>
              <h2 className="text-2xl font-bold text-white mb-8 flex items-center gap-3"><span className="text-purple-500 text-3xl">#</span> EDUCATION_PATH</h2>
              <div className="space-y-6 border-l-2 border-slate-800 pl-6 ml-3">
                {formations.map((edu, index) => (
                  <motion.div key={edu.id} className="relative group" initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.2 + (index * 0.1) }}>
                    <div className="absolute -left-[33px] top-1 h-4 w-4 rounded-full bg-slate-900 border-4 border-slate-700 group-hover:border-purple-500 transition-colors"></div>
                    <div className="bg-slate-900/50 p-5 lg:p-6 rounded-lg border border-slate-800 hover:border-purple-500/50 hover:bg-slate-900 transition-all duration-300">
                      <div className="flex flex-col sm:flex-row sm:justify-between sm:items-start mb-2 gap-2">
                        <h3 className="text-lg lg:text-xl font-bold text-white">{edu.title}</h3>
                        <span className={`text-[10px] lg:text-xs font-bold px-3 py-1 rounded-full border whitespace-nowrap w-fit ${edu.date_range.toLowerCase().includes('maintenant') ? 'bg-green-500/20 text-green-400 border-green-500/50 shadow-[0_0_10px_rgba(34,197,94,0.3)]' : 'text-purple-300 bg-purple-900/20 border-purple-900/30'}`}>
                          {edu.date_range}
                        </span>
                      </div>
                      <div className="flex items-center gap-2 text-purple-400 text-xs lg:text-sm mb-4 font-bold">
                        <span>@ {edu.place}</span>
                      </div>
                      <FormattedText text={edu.description} />
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>

          </div>
        </div>

        <PDFModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} profile={profile} cvItems={cvItems} qrCodeUrl={qrCodeData} />
      </div>
    </PageTransition>
  );
}