/**
 * ResumeDocument — the PDF itself. The preview, the template gallery and the
 * download all render this component, so they always look the same.
 */

import { Document, Page, View, Text, Link } from '@react-pdf/renderer';
import { SANS, SERIF } from './fonts';

const THEMES = {
  classic: { font: SERIF, size: 10,  padding: 44, gap: 12, center: true },
  modern:  { font: SANS,  size: 10,  padding: 40, gap: 13 },
  sidebar: { font: SANS,  size: 9.5, padding: 28, gap: 13 },
  compact: { font: SANS,  size: 9,   padding: 32, gap: 8 },
};

const MUTED = '#4b5563';
const has = (...values) => values.some((v) => v?.trim());
const join = (values, separator) => values.filter((v) => v?.trim()).join(separator);
const lines = (text) => (text || '').split('\n').map((l) => l.replace(/^\s*[•●▪◦*–-]\s+/, '').trim()).filter(Boolean);

const toUrl = (value) => {
  const url = value.trim();
  if (/^https?:\/\//i.test(url)) return url;
  return /^[\w-]+(\.[\w-]+)+(\/\S*)?$/.test(url) ? `https://${url}` : null;
};

function Bullets({ text }) {
  return lines(text).map((line, i) => (
    <View key={i} style={{ flexDirection: 'row', marginTop: 2 }}>
      <Text style={{ width: 10 }}>•</Text>
      <Text style={{ flex: 1 }}>{line}</Text>
    </View>
  ));
}

function Section({ title, theme, accent, variant, color, children }) {
  const plain = variant === 'classic' || variant === 'compact';
  return (
    <View style={{ marginTop: theme.gap }}>
      <Text
        minPresenceAhead={40}
        style={{
          fontSize: theme.size + 1.5,
          fontWeight: 700,
          color: color || (variant === 'compact' ? '#111827' : accent),
          textTransform: plain ? 'uppercase' : 'none',
          letterSpacing: plain ? 0.6 : 0,
          borderBottomWidth: variant === 'sidebar' ? 0 : 0.8,
          borderBottomColor: variant === 'compact' ? '#9ca3af' : accent,
          paddingBottom: 2,
          marginBottom: 4,
        }}
      >
        {title}
      </Text>
      {children}
    </View>
  );
}

function Entry({ title, subtitle, dates, description, theme, first }) {
  return (
    <View style={{ marginTop: first ? 0 : theme.gap * 0.6 }}>
      <View wrap={false} minPresenceAhead={20}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
          <Text style={{ fontWeight: 700, flex: 1, paddingRight: 8 }}>{title}</Text>
          {has(dates) && <Text style={{ color: MUTED }}>{dates}</Text>}
        </View>
        {has(subtitle) && <Text style={{ color: MUTED }}>{subtitle}</Text>}
      </View>
      <Bullets text={description} />
    </View>
  );
}

const dateRange = (item) => join([item.startDate, item.endDate], ' – ');

function MainSections({ content, skipSkills, ...look }) {
  const { theme } = look;
  const experience = content.experience.filter((e) => has(e.role, e.company, e.description));
  const education = content.education.filter((e) => has(e.degree, e.school, e.description));
  const projects = content.projects.filter((p) => has(p.name, p.description));
  const skills = content.skills.filter((s) => has(s.items));
  const sections = content.sections.filter((s) => has(s.title, s.content));

  return (
    <>
      {has(content.summary) && (
        <Section title="Summary" {...look}><Text>{content.summary.trim()}</Text></Section>
      )}
      {experience.length > 0 && (
        <Section title="Experience" {...look}>
          {experience.map((e, i) => (
            <Entry
              key={i} first={i === 0} theme={theme} dates={dateRange(e)} description={e.description}
              title={e.role || e.company}
              subtitle={join([e.role ? e.company : '', e.location], ', ')}
            />
          ))}
        </Section>
      )}
      {projects.length > 0 && (
        <Section title="Projects" {...look}>
          {projects.map((p, i) => (
            <Entry
              key={i} first={i === 0} theme={theme} description={p.description}
              title={p.name} subtitle={join([p.tech, p.link], ' | ')}
            />
          ))}
        </Section>
      )}
      {education.length > 0 && (
        <Section title="Education" {...look}>
          {education.map((e, i) => (
            <Entry
              key={i} first={i === 0} theme={theme} dates={dateRange(e)} description={e.description}
              title={e.degree || e.school}
              subtitle={join([e.degree ? e.school : '', e.location], ', ')}
            />
          ))}
        </Section>
      )}
      {!skipSkills && skills.length > 0 && (
        <Section title="Skills" {...look}><Skills skills={skills} /></Section>
      )}
      {sections.map((s, i) => (
        <Section key={i} title={s.title || 'Other'} {...look}><Bullets text={s.content} /></Section>
      ))}
    </>
  );
}

function Skills({ skills }) {
  return skills.map((s, i) => (
    <Text key={i} style={{ marginTop: i ? 2 : 0 }}>
      {has(s.category) && <Text style={{ fontWeight: 700 }}>{s.category.trim()}: </Text>}
      {s.items.trim()}
    </Text>
  ));
}

const contactItems = (content) => [
  ...[content.email, content.phone, content.location].filter((v) => has(v)).map((text) => ({ text })),
  ...content.links.filter((l) => has(l.url, l.label)).map((l) => ({ text: l.label || l.url, href: toUrl(l.url) })),
];

function ContactItem({ text, href, color }) {
  return href
    ? <Link src={href} style={{ color, textDecoration: 'underline' }}>{text}</Link>
    : <Text style={{ color }}>{text}</Text>;
}

function ContactLine({ content, color, center }) {
  return (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: center ? 'center' : 'flex-start', marginTop: 4 }}>
      {contactItems(content).map((item, i) => (
        <View key={i} style={{ flexDirection: 'row' }}>
          {i > 0 && <Text style={{ color, marginHorizontal: 5 }}>|</Text>}
          <ContactItem {...item} color={color} />
        </View>
      ))}
    </View>
  );
}

function Name({ content, size, color, center }) {
  const textAlign = center ? 'center' : 'left';
  return (
    <>
      <Text style={{ fontSize: size, fontWeight: 700, color, textAlign, lineHeight: 1.25 }}>{content.fullName || 'Your Name'}</Text>
      {has(content.headline) && <Text style={{ fontSize: size * 0.5, color, textAlign }}>{content.headline}</Text>}
    </>
  );
}

export default function ResumeDocument({ content, template, accentColor }) {
  const variant = THEMES[template] ? template : 'classic';
  const theme = THEMES[variant];
  const look = { theme, accent: accentColor, variant };
  const page = { fontFamily: theme.font, fontSize: theme.size, lineHeight: 1.4, color: '#111827' };

  let body;
  if (variant === 'sidebar') {
    const skills = content.skills.filter((s) => has(s.items));
    body = (
      <Page size="A4" style={{ ...page, flexDirection: 'row', paddingVertical: theme.padding }}>
        {/* The coloured column is drawn on every page */}
        <View fixed style={{ position: 'absolute', top: 0, bottom: 0, left: 0, width: 185, backgroundColor: accentColor }} />
        <View style={{ width: 185, paddingHorizontal: 18 }}>
          <Name content={content} size={20} color="#ffffff" />
          <Section title="Contact" {...look} color="#ffffff">
            {contactItems(content).map((item, i) => (
              <View key={i} style={{ marginTop: i ? 3 : 0 }}><ContactItem {...item} color="#ffffff" /></View>
            ))}
          </Section>
          {skills.length > 0 && (
            <Section title="Skills" {...look} color="#ffffff">
              {skills.map((s, i) => (
                <View key={i} style={{ marginTop: i ? 5 : 0 }}>
                  {has(s.category) && <Text style={{ fontWeight: 700, color: '#ffffff' }}>{s.category}</Text>}
                  <Text style={{ color: '#ffffff' }}>{s.items}</Text>
                </View>
              ))}
            </Section>
          )}
        </View>
        <View style={{ flex: 1, paddingHorizontal: 24, marginTop: -theme.gap }}>
          <MainSections content={content} skipSkills {...look} />
        </View>
      </Page>
    );
  } else {
    const modern = variant === 'modern';
    body = (
      <Page size="A4" style={{ ...page, paddingVertical: theme.padding, paddingHorizontal: theme.padding }}>
        <View style={modern ? { backgroundColor: accentColor, margin: -theme.padding, marginBottom: 4, padding: theme.padding, paddingVertical: 26 } : {}}>
          <Name content={content} size={variant === 'compact' ? 18 : 22} color={modern ? '#ffffff' : '#111827'} center={theme.center} />
          <ContactLine content={content} color={modern ? '#ffffff' : MUTED} center={theme.center} />
        </View>
        <MainSections content={content} {...look} />
      </Page>
    );
  }

  return (
    <Document title={content.fullName ? `${content.fullName} - Resume` : 'Resume'} author={content.fullName || undefined}>
      {body}
    </Document>
  );
}
