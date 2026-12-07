import React from 'react';
import { Page, Text, View, Document, StyleSheet, Font, Image, Svg, Circle, Path, Link } from '@react-pdf/renderer';

Font.register({
  family: 'Courier',
  src: 'https://fonts.gstatic.com/s/courierprime/v9/u-450i2J9k-pS3u8fG3ax00.ttf'
});
Font.registerHyphenationCallback(word => [word]);

const styles = StyleSheet.create({
  page: { backgroundColor: '#FFFFFF', fontFamily: 'Courier', padding: 24, fontSize: 9, lineHeight: 1.25, color: '#333' },

  container: { flexDirection: 'row', width: '100%' },

  sidebar: { width: '36%', borderRight: '1px solid #e5e7eb', paddingRight: 12 },
  main: { width: '64%', paddingLeft: 12 },

  avatar: { width: 90, height: 90, borderRadius: 45, objectFit: 'cover', marginBottom: 12, border: '4px solid #16a34a', alignSelf: 'center' },
  headerName: { fontSize: 15, fontWeight: 'bold', color: '#111', marginBottom: 2, textTransform: 'uppercase', letterSpacing: 0.5, textAlign: 'center' },
  headerRole: { fontSize: 10, color: '#16a34a', marginBottom: 10, fontWeight: 'bold', textAlign: 'center' },

  infoSection: { marginBottom: 7, paddingBottom: 7, borderBottom: '1px solid #f3f4f6' },
  infoRow: { marginBottom: 5 },
  infoLabel: { fontSize: 7, color: '#9ca3af', fontWeight: 'bold', textTransform: 'uppercase', marginBottom: 1 },
  infoValue: { fontSize: 9, color: '#374151', fontWeight: 'bold', flexDirection: 'row', alignItems: 'center' },
  emailValue: { fontSize: 9, color: '#374151', fontWeight: 'bold' },
  linkValue: { fontSize: 9, color: '#16a34a', fontWeight: 'bold', textDecoration: 'none' },

  sidebarSectionTitle: { fontSize: 10, fontWeight: 'bold', color: '#16a34a', marginBottom: 5, marginTop: 6, textTransform: 'uppercase' },

  skillGroup: { marginBottom: 3, flexDirection: 'row', flexWrap: 'wrap' },
  skillGroupTitle: { fontSize: 8, fontWeight: 'bold', color: '#16a34a', textTransform: 'uppercase' },
  skillGroupItems: { fontSize: 8, color: '#4b5563' },

  mainSectionTitle: { fontSize: 12, fontWeight: 'bold', color: '#16a34a', marginTop: 4, marginBottom: 10, textTransform: 'uppercase', borderBottom: '1px solid #16a34a', paddingBottom: 3, letterSpacing: 1 },

  itemContainer: { marginBottom: 12, paddingLeft: 8, borderLeft: '2px solid #f3f4f6' },
  itemHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 2 },
  itemTitle: { fontSize: 11, fontWeight: 'bold', color: '#000', maxWidth: '75%' },
  itemDateBadge: { fontSize: 8, color: '#065f46', backgroundColor: '#d1fae5', padding: '2px 6px', borderRadius: 8, fontWeight: 'bold' },
  itemPlace: { fontSize: 9, color: '#6b7280', fontStyle: 'italic', marginBottom: 4 },

  listItem: { flexDirection: 'row', marginBottom: 2, alignItems: 'flex-start' },
  subListItem: { flexDirection: 'row', marginBottom: 2, alignItems: 'flex-start', marginLeft: 12 },
  listText: { fontSize: 9, color: '#4b5563', marginLeft: 4, flex: 1 },

  normalText: { fontSize: 9, color: '#4b5563', marginBottom: 2, textAlign: 'justify' },

  qrContainer: {
    position: 'absolute',
    bottom: 20,
    right: 20,
    alignItems: 'center',
    backgroundColor: '#ffffff',
    padding: 5,
    borderRadius: 8,
    border: '1px solid #f3f4f6',
    zIndex: 10
  },
  qrImage: { width: 50, height: 50, marginBottom: 2 },
  qrText: { fontSize: 6, color: '#16a34a', textTransform: 'uppercase', fontWeight: 'bold', textDecoration: 'none' },
});

const SvgBullet = () => (<Svg viewBox="0 0 10 10" style={{ width: 3, height: 3, marginTop: 4 }}><Circle cx="5" cy="5" r="5" fill="#16a34a" /></Svg>);
const SvgSubBullet = () => (<Svg viewBox="0 0 10 10" style={{ width: 2.5, height: 2.5, marginTop: 4.5 }}><Circle cx="5" cy="5" r="4" stroke="#16a34a" strokeWidth="1.5" fill="none" /></Svg>);
const SvgCheck = () => (<Svg viewBox="0 0 24 24" style={{ width: 7, height: 7, marginTop: 2 }}><Path d="M20 6L9 17l-5-5" stroke="#16a34a" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" fill="none" /></Svg>);
const SvgStatus = ({ color }) => (<Svg viewBox="0 0 10 10" style={{ width: 5, height: 5, marginRight: 5 }}><Circle cx="5" cy="5" r="5" fill={color} /></Svg>);

const FormattedDescription = ({ text }) => {
  if (!text) return null;
  const lines = text.replace(/\\n/g, '\n').split('\n');
  return (
    <View>{lines.map((line, i) => {
      const trimmed = line.trim();
      if (!trimmed) return null;

      if (trimmed.startsWith('-*')) {
        return (
          <View key={i} style={styles.subListItem}>
            <SvgSubBullet />
            <Text style={styles.listText}>{trimmed.substring(2).trim()}</Text>
          </View>
        );
      }

      if (trimmed.startsWith('-')) {
        return (
          <View key={i} style={styles.listItem}>
            <SvgBullet />
            <Text style={styles.listText}>{trimmed.substring(1).trim()}</Text>
          </View>
        );
      }

      return (<Text key={i} style={styles.normalText}>{trimmed}</Text>);
    })}</View>
  );
};

export const CVPDF = ({ profile, cvItems, qrCodeUrl }) => {
  const experiences = cvItems.filter(item => item.category === 'experience');
  const formations = cvItems.filter(item => item.category === 'formation');
  const portfolioUrl = "https://mpatin-portfolio.vercel.app";

  const calculateAge = (birthDateString) => {
    if (!birthDateString) return 0;
    const today = new Date();
    const birthDate = new Date(birthDateString);
    let age = today.getFullYear() - birthDate.getFullYear();
    const m = today.getMonth() - birthDate.getMonth();
    if (m < 0 || (m === 0 && today.getDate() < birthDate.getDate())) age--;
    return age;
  };
  const age = calculateAge(profile?.birth_date);
  const getStatusHex = (status) => { if (!status) return '#6b7280'; const s = status.toLowerCase(); if (s.includes('open')) return '#22c55e'; if (s.includes('poste')) return '#ef4444'; if (s.includes('freelance')) return '#a855f7'; if (s.includes('écoute')) return '#f97316'; return '#3b82f6'; };
  const safeName = profile?.full_name || 'CV';

  return (
    <Document title={`CV - ${safeName}`} author={safeName} subject="SysAdmin & Dev" creator="Portfolio App">
      <Page size="A4" style={styles.page}>

        <View style={styles.container}>

          {/* --- COLONNE GAUCHE --- */}
          <View style={styles.sidebar}>
            {profile?.avatar_url && (<Image src={profile.avatar_url} style={styles.avatar} />)}
            <Text style={styles.headerName}>{profile?.full_name}</Text>
            <Text style={styles.headerRole}>{profile?.role}</Text>

            <View style={styles.infoSection}>
              <View style={styles.infoRow}><Text style={styles.infoLabel}>Email</Text><Text style={styles.emailValue}>{profile?.email}</Text></View>
              <View style={styles.infoRow}><Text style={styles.infoLabel}>Tél</Text><Text style={styles.infoValue}>{profile?.phone}</Text></View>
              <View style={styles.infoRow}><Text style={styles.infoLabel}>Lieu</Text><Text style={styles.infoValue}>{profile?.location}</Text></View>
              <View style={styles.infoRow}><Text style={styles.infoLabel}>Âge</Text><Text style={styles.infoValue}>{age} ans</Text></View>
              <View style={styles.infoRow}><Text style={styles.infoLabel}>Permis</Text><Text style={styles.infoValue}>{profile?.driving_license}</Text></View>

              <View style={styles.infoRow}>
                <Text style={styles.infoLabel}>LinkedIn</Text>
                <Link src="https://linkedin.com/in/matheo-patin" style={styles.linkValue}>
                  in/matheo-patin
                </Link>
              </View>
            </View>

            {profile?.languages && profile.languages.length > 0 && (
              <View style={styles.infoSection} wrap={false}>
                <Text style={styles.sidebarSectionTitle}>Langues</Text>
                {profile.languages.map((l, i) => (<View key={i} style={styles.listItem}><SvgBullet /><Text style={styles.listText}>{l}</Text></View>))}
              </View>
            )}

            {profile?.certifications && profile.certifications.length > 0 && (
              <View style={styles.infoSection} wrap={false}>
                <Text style={styles.sidebarSectionTitle}>Certifs / Diplômes</Text>
                {profile.certifications.map((certStr, i) => {
                  const parts = certStr.split('|');
                  const hasDate = parts.length > 1;
                  const title = hasDate ? parts[1] : certStr;
                  const year = hasDate && parts[0] !== '0000-00-00' ? parts[0].substring(0, 4) : '';
                  return (
                    <View key={i} style={styles.listItem}>
                      <SvgCheck />
                      <Text style={styles.listText}>{year ? `${year} - ` : ''}{title}</Text>
                    </View>
                  )
                })}
              </View>
            )}

            {profile?.hard_skills && profile.hard_skills.length > 0 && (
              <View style={styles.infoSection} wrap={false}>
                <Text style={styles.sidebarSectionTitle}>Hard Skills & Outils</Text>
                {profile.hard_skills.map((skillStr, i) => {
                  const [cat, items] = skillStr.includes('|') ? skillStr.split('|') : ['Général', skillStr];
                  return (
                    <View key={i} style={styles.skillGroup} wrap={false}>
                      <Text>
                        <Text style={styles.skillGroupTitle}>{cat} : </Text>
                        <Text style={styles.skillGroupItems}>{items}</Text>
                      </Text>
                    </View>
                  )
                })}
              </View>
            )}

            {/* --- QUALITÉS (Soft Skills) --- */}
            {profile?.soft_skills && profile.soft_skills.length > 0 && (
               <View wrap={false}>
                 <Text style={styles.sidebarSectionTitle}>Personnalité</Text>
                 {profile.soft_skills.map((q, i) => (
                   <View key={i} style={styles.listItem}>
                     <SvgCheck />
                     <Text style={styles.listText}>{q}</Text>
                   </View>
                 ))}
               </View>
            )}
            
          </View>

          {/* --- COLONNE DROITE --- */}
          <View style={styles.main}>
            {experiences.length > 0 && (
              <View>
                <Text style={styles.mainSectionTitle}># EXPÉRIENCES PROFESSIONNELLES</Text>
                {experiences.map(exp => (
                  <View key={exp.id} style={styles.itemContainer}>

                    <View wrap={false}>
                      <View style={styles.itemHeader}>
                        <Text style={styles.itemTitle}>{exp.title}</Text>
                        <Text style={styles.itemDateBadge}>{exp.date_range}</Text>
                      </View>
                      <Text style={styles.itemPlace}>@ {exp.place}</Text>
                    </View>

                    <FormattedDescription text={exp.description} />
                  </View>
                ))}
              </View>
            )}

            {formations.length > 0 && (
              <View>
                <Text style={styles.mainSectionTitle} wrap={false}># FORMATIONS</Text>
                {formations.map(edu => (
                  <View key={edu.id} style={styles.itemContainer}>
                    <View wrap={false}>
                      <View style={styles.itemHeader}>
                        <Text style={styles.itemTitle}>{edu.title}</Text>
                        <Text style={styles.itemDateBadge}>{edu.date_range}</Text>
                      </View>
                      <Text style={styles.itemPlace}>@ {edu.place}</Text>
                    </View>
                    <FormattedDescription text={edu.description} />
                  </View>
                ))}
              </View>
            )}

            {/* --- CENTRES D'INTÉRÊTS AVEC PUCE EN BAS À GAUCHE DU QR CODE --- */}
            {profile?.interests && profile.interests.length > 0 && (
               <View style={{ marginTop: 20, paddingRight: 80 }} wrap={false}>
                 <Text style={styles.mainSectionTitle} wrap={false}># CENTRES D'INTÉRÊTS</Text>
                 {profile.interests.map((interest, i) => (
                   <View key={i} style={styles.listItem}>
                     <SvgBullet />
                     <Text style={styles.listText}>{interest}</Text>
                   </View>
                 ))}
               </View>
            )}
            
          </View>
        </View>

        {/* --- QR CODE (Affiché UNIQUEMENT sur la page 1) --- */}
        {qrCodeUrl && (
          <View style={styles.qrContainer} fixed render={({ pageNumber }) => (
            pageNumber === 1 ? (
              <View style={{ alignItems: 'center' }}>
                <Link src={portfolioUrl}><Image src={qrCodeUrl} style={styles.qrImage} /></Link>
                <Link src={portfolioUrl} style={styles.qrText}>SCAN OR CLICK</Link>
              </View>
            ) : null
          )} />
        )}

      </Page>
    </Document>
  );
};