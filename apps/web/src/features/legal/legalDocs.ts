// Generated from the client's legal documents (PDF drafts dated 24 November 2026). Change the wording here
// only to match a newer version of those documents, never to rephrase them.
export type LegalBlock = { t: 'h2' | 'h3' | 'p' | 'li'; x: string } | { t: 'kv'; k: string; x: string };
export type LegalDoc = {
  title: string;
  effective: string;
  updated: string;
  status: string;
  blocks: readonly LegalBlock[];
};
export type LegalKey = 'privacy' | 'terms' | 'refunds' | 'safety';
export const LEGAL_DOCS: Record<LegalKey, LegalDoc> = {
  privacy: {
    title: 'Privacy Policy',
    effective: '24 November 2026',
    updated: '24 November 2026',
    status: 'Draft for legal and operational review',
    blocks: [
      {
        t: 'h2',
        x: '1. Introduction',
      },
      {
        t: 'p',
        x: 'SportBridge is a digital sports platform operated by MAMOKOENA TECHNOLOGIES (PTY) LTD ("SportBridge", "we", "us" or "our"). The platform is intended to connect athletes, parents and guardians, coaches, sporting organisations, schools, federations, government institutions, businesses and individuals with sporting opportunities, events, programmes and development resources.',
      },
      {
        t: 'p',
        x: 'This Privacy Policy explains how we collect, use, store, disclose and otherwise process personal information when people visit sportbridge.co.za, register for an account or use SportBridge services. We aim to process personal information responsibly and in accordance with the Protection of Personal Information Act 4 of 2013 (POPIA) and other applicable laws.',
      },
      {
        t: 'p',
        x: 'This policy should be read together with the SportBridge Terms and Conditions and any notices or consent forms presented when a person uses a particular feature. If a feature is still being developed, its processing practices must be confirmed and this policy updated before that feature is activated.',
      },
      {
        t: 'h2',
        x: '2. Responsible party and contact details',
      },
      {
        t: 'kv',
        k: 'Responsible party',
        x: 'MAMOKOENA TECHNOLOGIES (PTY) LTD, trading as SportBridge',
      },
      {
        t: 'kv',
        k: 'Company registration number',
        x: '2026/554866/07',
      },
      {
        t: 'kv',
        k: 'Registered office',
        x: 'The Parks Luxury Apartments, Block 32, Unit 1C, Riversands Boulevard, Riversands, Johannesburg, Gauteng, 1684, South Africa',
      },
      {
        t: 'kv',
        k: 'Website',
        x: 'sportbridge.co.za',
      },
      {
        t: 'kv',
        k: 'General and privacy enquiries',
        x: 'support@sportbridge.co.za',
      },
      {
        t: 'kv',
        k: 'Telephone',
        x: '081 707 0945',
      },
      {
        t: 'p',
        x: 'SportBridge has not yet confirmed the appointment and registration of its Information Officer. Until the Information Officer’s details are confirmed, privacy enquiries may be sent to support@sportbridge.co.za and will be directed to the appropriate person. The company should update this policy with the Information Officer’s contact details once appointed and registered.',
      },
      {
        t: 'h2',
        x: '3. Who this policy applies to',
      },
      {
        t: 'p',
        x: 'This policy applies to visitors and users of SportBridge, including athletes, parents and guardians, coaches, individuals, sporting organisations and other participating entities such as schools, federations, government institutions, businesses, sponsors, event organisers and facility operators. It also applies to personal information processed by SportBridge administrators and authorised service providers on our behalf.',
      },
      {
        t: 'h2',
        x: '4. Personal information we may collect',
      },
      {
        t: 'p',
        x: 'The information collected depends on the user’s account type, the features used and the information the user chooses or is required to provide. It may include:',
      },
      {
        t: 'h3',
        x: '4.1 Identity and account information',
      },
      {
        t: 'li',
        x: 'Full name and surname, date of birth or age, gender where provided, profile photograph, account credentials and information needed to create or manage an account.',
      },
      {
        t: 'li',
        x: 'Identity or supporting documents where reasonably required for verification, safeguarding, legal compliance or a particular service.',
      },
      {
        t: 'h3',
        x: '4.2 Contact and location information',
      },
      {
        t: 'li',
        x: 'Email address, mobile or telephone number, residential or business address and general location.',
      },
      {
        t: 'li',
        x: 'Emergency contact details where that feature is introduced and the information is provided. Emergency contact information is not currently confirmed as a live registration field.',
      },
      {
        t: 'h3',
        x: '4.3 Athlete information',
      },
      {
        t: 'li',
        x: 'Sporting disciplines and interests, sporting history, club or school affiliations, achievements, qualifications, competition participation and results.',
      },
      {
        t: 'li',
        x: 'Training, development and performance information, and photographs or videos submitted to an athlete profile or sporting activity.',
      },
      {
        t: 'h3',
        x: '4.4 Parent or guardian information',
      },
      {
        t: 'li',
        x: 'Parent or guardian name and contact details, relationship to the child, information reasonably needed to establish authority, and records of consent or authorisation.',
      },
      {
        t: 'h3',
        x: '4.5 Coach information',
      },
      {
        t: 'li',
        x: 'Professional experience, sporting disciplines, coaching qualifications or certifications, organisational affiliations, profile information and supporting verification material where applicable.',
      },
      {
        t: 'h3',
        x: '4.6 Organisation information',
      },
      {
        t: 'li',
        x: 'Organisation name and type, registration or verification details, addresses, authorised representatives and contact details, programmes, events, facilities and opportunities listed on the platform.',
      },
      {
        t: 'h3',
        x: '4.7 Technical and usage information',
      },
      {
        t: 'li',
        x: 'IP address, browser and device information, operating system, login and access records, technical logs, and information about how the website or platform is used. We will endeavour to collect information that is adequate, relevant and not excessive for the purpose for which it is processed. Where a field is optional, this should be made clear at the point of collection.',
      },
      {
        t: 'h2',
        x: '5. How we use personal information',
      },
      {
        t: 'p',
        x: 'Depending on the feature and the applicable lawful basis, SportBridge may process personal information to:',
      },
      {
        t: 'li',
        x: 'create, authenticate, administer and secure user accounts;',
      },
      {
        t: 'li',
        x: 'verify users, coaches, organisations and representatives where appropriate;',
      },
      {
        t: 'li',
        x: 'create and manage athlete, coach, parent, individual and organisation profiles;',
      },
      {
        t: 'li',
        x: 'connect users with relevant coaches, schools, clubs, federations, organisations and sporting opportunities;',
      },
      {
        t: 'li',
        x: 'administer events, competitions, trials, camps, programmes, applications and registrations;',
      },
      {
        t: 'li',
        x: 'support athlete development and display relevant sporting achievements or progress;',
      },
      {
        t: 'li',
        x: 'enable messaging, notifications and other platform communications;',
      },
      {
        t: 'li',
        x: 'manage subscriptions, payments, billing and customer support;',
      },
      {
        t: 'li',
        x: 'maintain, troubleshoot, protect and improve the platform;',
      },
      {
        t: 'li',
        x: 'investigate suspected fraud, abuse, security incidents or breaches of platform rules; and',
      },
      {
        t: 'li',
        x: 'comply with legal obligations and establish, exercise or defend legal claims. The lawful basis for processing may include consent, performance of a contract or steps requested before entering a contract, compliance with a legal obligation, protection of a legitimate interest, or another basis permitted by POPIA. Where we rely on consent, it must be voluntary, specific and informed, and users may withdraw it subject to legal and operational limitations.',
      },
      {
        t: 'h2',
        x: '6. Children’s personal information',
      },
      {
        t: 'p',
        x: 'SportBridge may be used by athletes under the age of 18. We recognise that children’s personal information receives special protection under POPIA. Where SportBridge processes a child’s personal information, it will do so only where a lawful justification under POPIA applies, including consent from a competent person where required.',
      },
      {
        t: 'p',
        x: 'SportBridge’s intended account process is that a parent or legal guardian must approve the registration of an athlete under 18 before the account is activated. The platform should implement a reliable method to verify the parent or guardian’s authority and record the consent or other applicable lawful basis.',
      },
      {
        t: 'li',
        x: 'A parent or guardian should be able to create or oversee the child’s account and manage the available profile and privacy settings.',
      },
      {
        t: 'li',
        x: 'Profiles of minors should be private by default. Any public display or disclosure of a minor’s information should require a separate, clear and appropriate authorisation and be subject to safeguards.',
      },
      {
        t: 'li',
        x: 'Access by coaches, schools, clubs, organisations or other users should be limited to information needed for an authorised sporting purpose.',
      },
      {
        t: 'li',
        x: 'Photographs, videos, contact details, location information and other identifying details about a child should be handled with particular care.',
      },
      {
        t: 'li',
        x: 'Parents or guardians should be able to contact SportBridge to raise concerns, request access or correction, or request deletion where legally permissible. SportBridge will not knowingly process children’s personal information in a manner prohibited by POPIA. The consent and account-control mechanisms described above must be implemented and tested before registrations by minors are enabled.',
      },
      {
        t: 'h2',
        x: '7. Profiles, visibility and user-generated content',
      },
      {
        t: 'p',
        x: 'SportBridge allows users to create profiles and, where available, upload photographs, videos, achievements and other content. Profile visibility may be controlled through privacy settings and may differ by account type and feature. Some information may be publicly visible where a user selects or authorises public visibility.',
      },
      {
        t: 'p',
        x: 'Users should avoid publishing unnecessary sensitive or private information. Users must only upload content they are authorised to share and must respect the privacy and intellectual property rights of others. For minors, the safeguards in section 6 apply.',
      },
      {
        t: 'p',
        x: 'The platform is being developed and not all profile, privacy, upload, download or sharing controls may yet be available. SportBridge will describe these controls accurately when the relevant functionality is launched.',
      },
      {
        t: 'h2',
        x: '8. Sharing and disclosure of personal information',
      },
      {
        t: 'p',
        x: 'SportBridge may disclose relevant personal information where necessary for the platform’s services, where the user has authorised the disclosure, or where another lawful basis applies. Potential recipients include:',
      },
      {
        t: 'li',
        x: 'coaches and sporting organisations, including clubs, academies, schools, federations and associations;',
      },
      {
        t: 'li',
        x: 'parents or guardians who are authorised to manage or oversee an athlete’s account;',
      },
      {
        t: 'li',
        x: 'event organisers, programme operators, facility owners, sponsors or businesses involved in an opportunity or activity a user chooses to access;',
      },
      {
        t: 'li',
        x: 'service providers supporting hosting, cloud storage, payment processing, email, communications, analytics, identity verification, security and technical support; and',
      },
      {
        t: 'li',
        x: 'courts, regulators, law enforcement bodies or other authorities where disclosure is required or permitted by law. Access should be limited to what is reasonably necessary for the relevant purpose. SportBridge does not sell users’ personal information. Where a service provider processes personal information on our behalf, appropriate contractual and security safeguards should be in place as required by POPIA.',
      },
      {
        t: 'h2',
        x: '9. Messaging and communication',
      },
      {
        t: 'p',
        x: 'SportBridge may provide private messaging, parent-to-coach communication, athlete-to-coach communication, organisation-to-athlete communication, notifications and other communication features. Users should not use these features to send unlawful, abusive, misleading or unnecessary personal information.',
      },
      {
        t: 'p',
        x: 'SportBridge may investigate reports of inappropriate behaviour, misuse or security concerns and may restrict or suspend accounts in accordance with its terms and applicable law. Users should understand that information they send to another user may be seen, copied or retained by that recipient.',
      },
      {
        t: 'h2',
        x: '10. Events, opportunities and subscriptions',
      },
      {
        t: 'p',
        x: 'SportBridge may allow authorised users and organisations to list tournaments, competitions, golf days, trials, training camps, holiday programmes, scholarships, development programmes and other events or opportunities. Users may be able to apply, register or express interest through the platform.',
      },
      {
        t: 'p',
        x: 'Where a user applies or registers, relevant information may be shared with the organisation responsible for the event or opportunity. SportBridge may offer paid subscriptions that provide access to platform features, including event-listing functionality, according to the applicable subscription package. The listing of an event through a subscription is not, by itself, an additional event-listing charge unless the applicable package or terms expressly state otherwise.',
      },
      {
        t: 'p',
        x: 'SportBridge may use third-party payment providers. Those providers may collect and process payment details directly under their own privacy terms. SportBridge may receive transaction and subscription information needed to confirm payments, administer accounts and provide support. SportBridge does not intend to store full payment card details on its own systems unless this is specifically required and securely supported by its payment arrangements.',
      },
      {
        t: 'h2',
        x: '11. Special personal information',
      },
      {
        t: 'p',
        x: 'Some information that may arise in a sporting context, such as health, medical, biometric or other sensitive information, may qualify as special personal information under POPIA. SportBridge has not confirmed that it currently collects such information as a standard registration requirement.',
      },
      {
        t: 'p',
        x: 'If a feature requires special personal information, SportBridge must identify the specific purpose and lawful basis, determine whether an applicable POPIA authorisation or exception applies, provide an appropriate notice and implement additional safeguards before collecting or using it. Users should not submit medical or other sensitive information unless the relevant feature requests it and explains why it is needed.',
      },
      {
        t: 'h2',
        x: '12. Data storage, security and incidents',
      },
      {
        t: 'p',
        x: 'SportBridge may use infrastructure and service providers located in South Africa and other countries. The exact hosting, database, backup and service-provider arrangements must be confirmed and kept current.',
      },
      {
        t: 'p',
        x: 'SportBridge intends to use reasonable technical and organisational safeguards appropriate to the risks, which may include secure HTTPS connections, encryption, password protection, access controls, backups, security monitoring, account verification and restricted administrative access. The company will not represent that a particular control is in place unless it has been implemented and verified.',
      },
      {
        t: 'p',
        x: 'No online service can guarantee absolute security. Users should protect their passwords and notify SportBridge promptly if they suspect unauthorised access to an account.',
      },
      {
        t: 'p',
        x: 'If there are reasonable grounds to believe that personal information has been accessed or acquired by an unauthorised person, SportBridge will assess and respond to the incident and notify affected data subjects and the Information Regulator as required by POPIA.',
      },
      {
        t: 'h2',
        x: '13. International transfers',
      },
      {
        t: 'p',
        x: 'Because SportBridge may use local and international cloud infrastructure or service providers, personal information may be stored or processed outside South Africa. SportBridge will only transfer personal information outside South Africa where the requirements of section 72 of POPIA are met, including where an adequate level of protection or another permitted basis and safeguard applies. The countries, providers and safeguards should be confirmed before the relevant transfer takes place.',
      },
      {
        t: 'h2',
        x: '14. Retention and deletion',
      },
      {
        t: 'p',
        x: 'SportBridge will retain personal information only for as long as reasonably necessary for the purpose for which it was collected, or for a period required or permitted by law. Retention may depend on account status, subscription and transaction records, safeguarding needs, dispute resolution, security investigations and legal obligations.',
      },
      {
        t: 'p',
        x: 'When information is no longer required, SportBridge will take reasonable steps to delete, destroy or de-identify it securely. Account deletion functionality and the detailed retention schedule are still being finalised. Until self-service deletion is available, users may submit a request to support@sportbridge.co.za. Some information may need to be retained where the law requires it or where a lawful exception applies.',
      },
      {
        t: 'h2',
        x: '15. Cookies and analytics',
      },
      {
        t: 'p',
        x: 'SportBridge’s use of cookies and analytics tools is still being confirmed. When these technologies are introduced, the website should explain the types of cookies used, their purposes, how users can manage non-essential cookies and whether third-party analytics providers receive information. Essential technologies may be needed for security, account login and core website functionality.',
      },
      {
        t: 'h2',
        x: '16. Marketing and service communications',
      },
      {
        t: 'p',
        x: 'SportBridge may send service communications such as account, security, subscription, event and platform notices. It may also send sporting opportunities, programme announcements, platform updates and promotional offers. Direct marketing by electronic communication will be conducted in accordance with POPIA and other applicable laws. Where required, SportBridge will obtain consent and provide a simple way to opt out. Opting out of marketing will not prevent essential service or security messages.',
      },
      {
        t: 'h2',
        x: '17. Your rights',
      },
      {
        t: 'p',
        x: 'Subject to applicable law and any lawful limitations, users may:',
      },
      {
        t: 'li',
        x: 'request confirmation of whether SportBridge holds their personal information and request access to it;',
      },
      {
        t: 'li',
        x: 'request correction or deletion of information that is inaccurate, irrelevant, excessive, out of date, incomplete, misleading or obtained unlawfully;',
      },
      {
        t: 'li',
        x: 'object to processing on grounds permitted by POPIA;',
      },
      {
        t: 'li',
        x: 'withdraw consent where processing is based on consent, without affecting the lawfulness of processing before withdrawal;',
      },
      {
        t: 'li',
        x: 'object to direct marketing; and',
      },
      {
        t: 'li',
        x: 'lodge a complaint with the Information Regulator. Requests may be submitted through the user’s account where the relevant function is available, or by emailing support@sportbridge.co.za. SportBridge may need to verify the identity and authority of the requester before acting. Requests will be handled within the timeframes and procedures required by law.',
      },
      {
        t: 'h2',
        x: '18. Account responsibilities, reporting and enforcement',
      },
      {
        t: 'p',
        x: 'Users must provide accurate information, keep account credentials confidential, use the platform lawfully and respect other users’ privacy. Users must not access, collect, publish or share another person’s information without authority.',
      },
      {
        t: 'p',
        x: 'SportBridge provides or intends to provide reporting mechanisms for inappropriate behaviour, fake profiles, unauthorised photographs or videos and suspected misuse of personal information. SportBridge may investigate reports and, where appropriate, remove content, restrict access or suspend or terminate accounts in accordance with its terms and applicable law.',
      },
      {
        t: 'p',
        x: 'Some reporting and moderation features may still be under development.',
      },
      {
        t: 'h2',
        x: '19. Third-party websites and services',
      },
      {
        t: 'p',
        x: 'The platform may contain links to external websites or services. Those third parties operate under their own privacy policies and terms. SportBridge is not responsible for their independent privacy practices. Users should review the applicable notices before providing information to an external service.',
      },
      {
        t: 'h2',
        x: '20. Changes to this policy',
      },
      {
        t: 'p',
        x: 'SportBridge may update this Privacy Policy to reflect changes in law, platform features, data practices, service providers or business operations. The updated version will be published on sportbridge.co.za with a revised date. Where a material change requires renewed consent or direct communication, SportBridge will take appropriate steps.',
      },
      {
        t: 'h2',
        x: '21. Contact and complaints',
      },
      {
        t: 'p',
        x: 'For privacy questions, access requests, corrections, deletion requests or complaints, contact: MAMOKOENA TECHNOLOGIES (PTY) LTD trading as SportBridge',
      },
      {
        t: 'kv',
        k: 'Email',
        x: 'support@sportbridge.co.za',
      },
      {
        t: 'kv',
        k: 'Telephone',
        x: '081 707 0945',
      },
      {
        t: 'kv',
        k: 'Address',
        x: 'The Parks Luxury Apartments, Block 32, Unit 1C, Riversands Boulevard, Riversands, Johannesburg, Gauteng, 1684, South Africa',
      },
      {
        t: 'p',
        x: 'SportBridge will update this policy with the appointed Information Officer’s details once the appointment and registration have been completed.',
      },
      {
        t: 'p',
        x: 'A person may also lodge a complaint with the Information Regulator of South Africa. Website: inforegulator.org.za. Contact details and complaint procedures should be checked on the Regulator’s official website.',
      },
    ],
  },
  terms: {
    title: 'Terms and Conditions',
    effective: '24 November 2026',
    updated: '24 November 2026',
    status: 'Draft for legal and operational review',
    blocks: [
      {
        t: 'h2',
        x: '1. Introduction and acceptance',
      },
      {
        t: 'p',
        x: 'These Terms and Conditions ("Terms") govern access to and use of the SportBridge website at sportbridge.co.za and the SportBridge digital platform, including related features made available through the website and any future mobile application (together, the "Platform").',
      },
      {
        t: 'p',
        x: 'The Platform is operated by MAMOKOENA TECHNOLOGIES (PTY) LTD, registration number 2026/554866/07, trading as SportBridge ("SportBridge", "we", "us" or "our").',
      },
      {
        t: 'p',
        x: 'By accessing, registering for, subscribing to or using the Platform, you agree to these Terms and the SportBridge Privacy Policy. If you do not agree, do not use the Platform. If you register or act for an organisation or another person, you confirm that you are authorised to do so and to bind that person or organisation where applicable.',
      },
      {
        t: 'h2',
        x: '2. Company and contact details',
      },
      {
        t: 'kv',
        k: 'Legal entity',
        x: 'MAMOKOENA TECHNOLOGIES (PTY) LTD',
      },
      {
        t: 'kv',
        k: 'Trading name',
        x: 'SportBridge',
      },
      {
        t: 'kv',
        k: 'Registration number',
        x: '2026/554866/07',
      },
      {
        t: 'kv',
        k: 'Registered office',
        x: 'The Parks Luxury Apartments, Block 32, Unit 1C, Riversands Boulevard, Riversands, Johannesburg, Gauteng, 1684, South Africa',
      },
      {
        t: 'kv',
        k: 'Website',
        x: 'sportbridge.co.za',
      },
      {
        t: 'kv',
        k: 'Email',
        x: 'support@sportbridge.co.za',
      },
      {
        t: 'kv',
        k: 'Telephone',
        x: '081 707 0945',
      },
      {
        t: 'h2',
        x: '3. About SportBridge',
      },
      {
        t: 'p',
        x: 'SportBridge is a digital sports platform intended to connect athletes, parents and guardians, coaches, individuals and sporting organisations with sporting opportunities, programmes, events, development resources and one another. Organisation users may include sports clubs, academies, schools, federations, associations, leagues, government institutions, municipalities, non-profit organisations, event organisers, facility operators, businesses and sponsors.',
      },
      {
        t: 'p',
        x: 'The Platform may include profiles, directories, opportunities, events, programmes, applications, messaging, notifications, progress information, subscriptions and other features. Features may be introduced, changed, suspended or retired as the Platform develops.',
      },
      {
        t: 'p',
        x: 'A feature is only available when it is enabled and presented on the Platform.',
      },
      {
        t: 'h2',
        x: '4. Eligibility and account types',
      },
      {
        t: 'p',
        x: 'The Platform may support accounts for athletes, parents or guardians, coaches, individuals, sporting organisations and administrators, together with other categories introduced by SportBridge.',
      },
      {
        t: 'p',
        x: 'You must provide accurate, current and complete information when creating an account and keep it updated. You must not impersonate another person, create an account using false information or create an account for someone else without authority.',
      },
      {
        t: 'p',
        x: 'You must be legally capable of entering into a binding agreement to accept these Terms. Where a user is under 18, a parent or legal guardian must approve the registration before the account is activated. A parent or guardian who provides approval confirms that they are legally authorised to do so and agrees to oversee the minor’s use of the Platform. SportBridge may require reasonable evidence of identity or authority.',
      },
      {
        t: 'p',
        x: 'SportBridge may introduce additional age, verification or eligibility requirements for particular features, events or opportunities. Such requirements will be communicated when relevant.',
      },
      {
        t: 'h2',
        x: '5. Parent and guardian responsibilities',
      },
      {
        t: 'li',
        x: 'A parent or legal guardian must provide the required approval for an athlete under 18 before activation, where the Platform permits that athlete to register.',
      },
      {
        t: 'li',
        x: 'The parent or guardian must provide accurate information and keep contact details current.',
      },
      {
        t: 'li',
        x: 'The parent or guardian should supervise the minor’s use of the Platform, review available privacy settings and promptly report safety, privacy or account concerns.',
      },
      {
        t: 'li',
        x: 'The parent or guardian must not approve the sharing of information or content unless they have the authority to do so.',
      },
      {
        t: 'li',
        x: 'SportBridge may restrict a minor’s access or visibility where reasonably necessary for safety, legal compliance or platform integrity. The Platform’s parental approval and verification process is subject to implementation. Minor accounts must not be activated until the required process is operational.',
      },
      {
        t: 'h2',
        x: '6. Account security',
      },
      {
        t: 'p',
        x: 'You are responsible for maintaining the confidentiality of your login details and for activity carried out through your account, except to the extent that applicable law provides otherwise. You must use a strong password, not share credentials and notify SportBridge promptly at support@sportbridge.co.za if you suspect unauthorised access.',
      },
      {
        t: 'p',
        x: 'SportBridge may use verification, access controls, monitoring and other security measures. We may require additional verification, temporarily restrict an account or reset access where reasonably necessary to protect users or the Platform.',
      },
      {
        t: 'h2',
        x: '7. User profiles and information',
      },
      {
        t: 'p',
        x: 'Users may be able to create profiles containing information such as contact details, sporting interests, qualifications, achievements, affiliations, photographs, videos and development information. The information visible to others depends on the features and privacy settings available and the user’s choices.',
      },
      {
        t: 'p',
        x: 'You are responsible for ensuring that information you submit is accurate, lawful and appropriate. Do not include information about another person unless you have the necessary authority or permission. Do not publish another person’s personal information, image or video in a way that infringes their rights.',
      },
      {
        t: 'p',
        x: 'Public profiles may be discoverable by visitors or other users. Profiles belonging to minors should be private by default and must be subject to parental authorisation and appropriate safeguards before any public disclosure. Users must check the visibility settings available before uploading or publishing content.',
      },
      {
        t: 'h2',
        x: '8. Organisations, coaches and verification',
      },
      {
        t: 'p',
        x: 'Coaches and organisations must provide accurate information about their identity, qualifications, affiliations, legal status and authority to represent the relevant entity. SportBridge may request supporting documents or conduct reasonable verification checks.',
      },
      {
        t: 'p',
        x: 'A verification badge, status or listing, if provided, indicates only that specified checks have been completed to the extent described by SportBridge. It is not a guarantee of a person’s character, competence, suitability, safeguarding practices, financial standing or future conduct.',
      },
      {
        t: 'p',
        x: 'SportBridge may reject, suspend or remove a profile or listing if information is false, incomplete, misleading, expired or cannot reasonably be verified.',
      },
      {
        t: 'h2',
        x: '9. Opportunities, events and programmes',
      },
      {
        t: 'p',
        x: 'SportBridge may display or facilitate access to trials, tournaments, competitions, golf days, training camps, holiday programmes, scholarships, development programmes and other opportunities. Listings may be submitted by organisations or other authorised users.',
      },
      {
        t: 'p',
        x: 'Unless a listing expressly states otherwise, the organisation or event provider is responsible for the accuracy of its listing, eligibility criteria, selection decisions, event arrangements, supervision, safety, venue, schedule, cancellations, permits, insurance and delivery of the event or programme.',
      },
      {
        t: 'p',
        x: 'Submitting an application or expression of interest through SportBridge does not guarantee selection, admission, a place, a scholarship, employment, sponsorship or participation. The relevant provider makes its own decisions and may contact applicants directly.',
      },
      {
        t: 'p',
        x: 'Users must review the listing and any additional terms supplied by the organiser before applying, registering, travelling or making a payment. Any dispute about an event’s delivery, selection or cancellation should first be raised with the responsible organiser; SportBridge may assist with communication but is not automatically the event provider.',
      },
      {
        t: 'h2',
        x: '10. Event listings and organisation responsibilities',
      },
      {
        t: 'p',
        x: 'Eligible organisation users may be able to publish event and opportunity listings according to their account type and subscription package. Event-listing access is included only to the extent stated in the relevant package.',
      },
      {
        t: 'p',
        x: 'Organisations are responsible for ensuring that listings are truthful, lawful, current and not misleading. They must have authority to publish all text, images, logos and other materials submitted and must not publish information about minors without the necessary authority and safeguards.',
      },
      {
        t: 'p',
        x: 'SportBridge may review, edit for formatting, reject, suspend or remove listings that breach these Terms, applicable law or platform standards. Listing access does not constitute SportBridge’s endorsement, accreditation or guarantee of the organiser or event.',
      },
      {
        t: 'h2',
        x: '11. Subscriptions, fees and payments',
      },
      {
        t: 'p',
        x: 'Some Platform features may be available through paid subscriptions. The applicable package, price, billing frequency, included features, payment date, renewal arrangements and any applicable taxes will be displayed before purchase or otherwise communicated to the account holder.',
      },
      {
        t: 'p',
        x: 'The subscription model may provide access to features such as organisation profiles and event-listing functionality. Event listings are administered through the relevant user type and subscription package; no separate event-listing fee will be charged unless this is clearly disclosed before the transaction.',
      },
      {
        t: 'p',
        x: 'By purchasing a subscription, you authorise the applicable payment provider to process the payment method you select. Payments may be handled by third-party payment service providers under their own terms and privacy notices. SportBridge may receive transaction information needed to administer your subscription.',
      },
      {
        t: 'p',
        x: 'You are responsible for ensuring that payment details are valid and that sufficient funds are available. If a payment fails or is reversed, SportBridge may notify you and, after reasonable opportunity to resolve the issue, restrict paid features or suspend the subscription.',
      },
      {
        t: 'p',
        x: 'Prices and packages may change prospectively. SportBridge will communicate material changes before they take effect and will not apply a new price to an existing paid term without an appropriate notice or agreement.',
      },
      {
        t: 'h2',
        x: '12. Subscription renewal, cancellation and refunds',
      },
      {
        t: 'p',
        x: 'The billing period, renewal method and cancellation process will be shown at the point of purchase. Where a subscription renews automatically, the user will be informed of the renewal terms before subscribing.',
      },
      {
        t: 'p',
        x: 'Users may request cancellation through the account settings where available or by contacting support@sportbridge.co.za. Cancellation will take effect in accordance with the subscription terms and applicable law. Unless the applicable terms or law require otherwise, cancellation stops future renewal but does not automatically refund amounts already paid for a period that has begun.',
      },
      {
        t: 'p',
        x: 'Refunds, credits and cancellations will be handled in accordance with the applicable package terms and South African law, including the Consumer Protection Act 68 of 2008 where it applies. Nothing in these Terms excludes or limits a consumer right that cannot lawfully be excluded. Where a fixed-term consumer agreement is subject to statutory cancellation or renewal requirements, those requirements will apply.',
      },
      {
        t: 'p',
        x: 'The refund and cancellation rules for an event or programme may be set by the event organiser and must be disclosed by that organiser. SportBridge is not responsible for an organiser’s refund obligations unless SportBridge is expressly identified as the supplier responsible for that transaction.',
      },
      {
        t: 'h2',
        x: '13. Acceptable use',
      },
      {
        t: 'p',
        x: 'You agree to use the Platform lawfully, respectfully and only for its intended purposes. You must not:',
      },
      {
        t: 'li',
        x: 'harass, threaten, bully, exploit, groom, discriminate against or abuse another user;',
      },
      {
        t: 'li',
        x: 'contact or solicit a minor in an inappropriate or unauthorised manner;',
      },
      {
        t: 'li',
        x: 'misrepresent your identity, qualifications, affiliation, authority or sporting achievements;',
      },
      {
        t: 'li',
        x: 'upload unlawful, defamatory, obscene, discriminatory, deceptive or infringing material;',
      },
      {
        t: 'li',
        x: 'collect, scrape, copy, sell or misuse personal information or profile data without authority;',
      },
      {
        t: 'li',
        x: 'send spam, unsolicited promotions, phishing messages or malicious links;',
      },
      {
        t: 'li',
        x: 'interfere with the Platform, bypass security, probe systems or introduce malware;',
      },
      {
        t: 'li',
        x: 'use automated tools to access or extract Platform data without written permission;',
      },
      {
        t: 'li',
        x: 'infringe intellectual property, privacy, publicity or other rights; or',
      },
      {
        t: 'li',
        x: 'use the Platform for fraud, unlawful recruitment, unauthorised advertising or any unlawful purpose. SportBridge may investigate suspected violations and take proportionate action, including content removal, warnings, feature restrictions, suspension or termination.',
      },
      {
        t: 'h2',
        x: '14. Messaging and user interactions',
      },
      {
        t: 'p',
        x: 'The Platform may provide private messaging, parent-to-coach communication, athlete-to-coach communication, organisation-to-athlete communication and notifications. Users are responsible for their communications and should not share passwords, financial information or unnecessary sensitive information through messaging.',
      },
      {
        t: 'p',
        x: 'SportBridge does not supervise every interaction in real time and cannot guarantee the conduct, identity or intentions of every user. Users should report suspicious, abusive or unsafe behaviour using available reporting tools or by contacting support@sportbridge.co.za. Interactions involving minors should be subject to parental oversight and appropriate safeguarding controls.',
      },
      {
        t: 'h2',
        x: '15. User content and intellectual property',
      },
      {
        t: 'p',
        x: 'You retain ownership of content you lawfully create and upload, subject to the rights of third parties. You grant SportBridge a non-exclusive, worldwide, royalty-free licence to host, store, reproduce, display, transmit and technically adapt that content only as reasonably necessary to operate, provide, secure and promote the Platform and the features you choose to use. This licence ends when the content is deleted or the account is closed, except for copies retained for legal, security, backup or dispute-resolution purposes.',
      },
      {
        t: 'p',
        x: 'You warrant that you own or have permission to submit the content and to grant this licence. You must not upload content that infringes another person’s copyright, trademark, privacy, image or other rights.',
      },
      {
        t: 'p',
        x: 'The SportBridge name, branding, logos, software, design, text and other Platform materials are owned by or licensed to MAMOKOENA TECHNOLOGIES (PTY) LTD or relevant rights holders. You may not copy, modify, distribute, reverse engineer or commercially exploit them without prior written permission, except where the law permits.',
      },
      {
        t: 'h2',
        x: '16. Privacy and personal information',
      },
      {
        t: 'p',
        x: 'The collection and processing of personal information through the Platform is governed by the SportBridge Privacy Policy, which forms part of these Terms. Users should read it before registering or using the Platform.',
      },
      {
        t: 'p',
        x: 'Users must not access, use or disclose another person’s personal information except as authorised and for a legitimate purpose. Where a user submits information about a child or another person, the user must have the authority and lawful basis to do so.',
      },
      {
        t: 'h2',
        x: '17. Third-party services and links',
      },
      {
        t: 'p',
        x: 'The Platform may integrate with or link to third-party websites, payment providers, hosting services, communication tools or other services. Third-party services are operated independently and may be subject to separate terms and privacy policies. SportBridge is not responsible for third-party services to the extent that the law permits, and users should review the relevant third-party terms before using them.',
      },
      {
        t: 'h2',
        x: '18. Platform availability and changes',
      },
      {
        t: 'p',
        x: 'SportBridge will use reasonable efforts to maintain the Platform but does not guarantee uninterrupted, error-free or continuous availability. Access may be affected by maintenance, upgrades, outages, security incidents, connectivity, third-party services or circumstances beyond our reasonable control.',
      },
      {
        t: 'p',
        x: 'We may add, modify, suspend or discontinue features to improve the Platform, address security or legal requirements, or respond to operational needs. Where a change materially affects a paid subscription, SportBridge will provide notice as required by the applicable agreement and law.',
      },
      {
        t: 'h2',
        x: '19. Disclaimers and no guarantee of outcomes',
      },
      {
        t: 'p',
        x: 'SportBridge is a platform that facilitates connections and access to information. Unless expressly stated in a separate written agreement, SportBridge is not a sports club, school, coach, employer, scholarship provider, event organiser, medical provider, agent or governing body.',
      },
      {
        t: 'p',
        x: 'SportBridge does not guarantee that a user will be selected for a team, trial, scholarship, programme, competition or opportunity, or that a listing, profile, coach, organisation or event will meet a user’s expectations. Users and organisations are responsible for conducting appropriate checks and making their own decisions.',
      },
      {
        t: 'p',
        x: 'Information and listings supplied by users or third parties are their responsibility. SportBridge may moderate content but does not guarantee that all user-submitted information is accurate, complete or current.',
      },
      {
        t: 'h2',
        x: '20. Safety, insurance and participation',
      },
      {
        t: 'p',
        x: 'Users participate in sporting activities, training, events and programmes at their own discretion and subject to the rules and requirements of the relevant organiser or facility. Users and guardians should independently assess suitability, supervision, safety arrangements, medical considerations, insurance and transport before participation.',
      },
      {
        t: 'p',
        x: 'SportBridge does not provide medical advice or emergency services. In an emergency, contact the appropriate emergency services or responsible event organiser directly.',
      },
      {
        t: 'p',
        x: 'Organisations and event providers remain responsible for their own safeguarding obligations, staff and coach suitability checks, supervision, facilities, risk assessments, insurance and compliance with applicable laws.',
      },
      {
        t: 'h2',
        x: '21. Suspension and termination',
      },
      {
        t: 'p',
        x: 'You may stop using the Platform and request account closure through available account settings or by contacting support@sportbridge.co.za. Account closure does not remove obligations or liabilities accrued before closure, and certain records may be retained where required or permitted by law.',
      },
      {
        t: 'p',
        x: 'SportBridge may suspend, restrict or terminate access where it reasonably believes that a user has breached these Terms, provided false or misleading information, created a safety or security risk, failed to pay amounts due, infringed another person’s rights or where required by law. Where reasonably practicable, SportBridge will give notice and an opportunity to address the issue.',
      },
      {
        t: 'p',
        x: 'Immediate restriction may be necessary to protect users, especially minors, or the Platform. A user may contact SportBridge to query a suspension or termination decision. SportBridge will consider the information provided and respond where reasonably practicable.',
      },
      {
        t: 'h2',
        x: '22. Limitation of liability',
      },
      {
        t: 'p',
        x: 'Nothing in these Terms excludes or limits liability where such exclusion or limitation is prohibited by law, including liability for gross negligence, wilful misconduct, fraud or any non-excludable consumer right.',
      },
      {
        t: 'p',
        x: 'To the extent permitted by law, SportBridge will not be liable for indirect or consequential loss, loss of profit, opportunity, goodwill or data, or for acts or omissions of independent users, organisers or third-party providers. SportBridge’s liability for a particular paid service, if any, remains subject to applicable law and the specific agreement for that service.',
      },
      {
        t: 'p',
        x: 'Nothing in this section removes a user’s right to claim for direct loss where SportBridge is legally responsible.',
      },
      {
        t: 'h2',
        x: '23. Indemnity',
      },
      {
        t: 'p',
        x: 'To the extent permitted by law, you agree to be responsible for losses, claims, damages and reasonable costs arising directly from your unlawful use of the Platform, your breach of these Terms or your infringement of another person’s rights. This clause does not apply to the extent that the loss was caused by SportBridge’s own unlawful conduct or where the law prohibits such an indemnity.',
      },
      {
        t: 'h2',
        x: '24. Disputes and complaints',
      },
      {
        t: 'p',
        x: 'If you have a complaint or dispute, please first contact SportBridge at support@sportbridge.co.za with a clear description of the issue and relevant supporting information. We will endeavour to review and respond within a reasonable period.',
      },
      {
        t: 'p',
        x: 'Nothing in these Terms prevents a consumer from exercising rights or using remedies available under applicable South African law, including approaching a competent regulator, tribunal or court.',
      },
      {
        t: 'h2',
        x: '25. Governing law and jurisdiction',
      },
      {
        t: 'p',
        x: 'These Terms are governed by the laws of the Republic of South Africa. Subject to any mandatory consumer protections or statutory jurisdiction rules, disputes may be brought before a court with competent jurisdiction in South Africa.',
      },
      {
        t: 'h2',
        x: '26. Changes to these terms',
      },
      {
        t: 'p',
        x: 'SportBridge may update these Terms from time to time. The current version will be published on sportbridge.co.za and will show its effective or last-updated date. Where changes are material, SportBridge will take reasonable steps to notify affected users.',
      },
      {
        t: 'p',
        x: 'Continued use after the effective date of updated Terms may constitute acceptance where permitted by law. If you do not agree to a material change, you should stop using the affected service and may contact SportBridge about account closure or subscription cancellation.',
      },
      {
        t: 'h2',
        x: '27. General',
      },
      {
        t: 'p',
        x: 'If any provision of these Terms is found to be invalid or unenforceable, the remaining provisions will continue to apply to the extent possible. A failure or delay by SportBridge to enforce a provision is not a waiver of its rights. You may not transfer your account or rights under these Terms without SportBridge’s prior written consent. SportBridge may transfer its rights and obligations as part of a lawful business restructuring or transfer, subject to applicable law.',
      },
      {
        t: 'p',
        x: 'These Terms, together with the Privacy Policy and any feature-specific or subscription terms presented to you, form the agreement governing your use of the Platform. If there is a conflict, mandatory law prevails and any specific terms disclosed for a paid service will apply to that service to the extent of the conflict.',
      },
      {
        t: 'h2',
        x: '28. Contact',
      },
      {
        t: 'p',
        x: 'For support, complaints or questions about these Terms, contact: MAMOKOENA TECHNOLOGIES (PTY) LTD trading as SportBridge',
      },
      {
        t: 'kv',
        k: 'Email',
        x: 'support@sportbridge.co.za',
      },
      {
        t: 'kv',
        k: 'Telephone',
        x: '081 707 0945',
      },
      {
        t: 'kv',
        k: 'Address',
        x: 'The Parks Luxury Apartments, Block 32, Unit 1C, Riversands Boulevard, Riversands, Johannesburg, Gauteng, 1684, South Africa',
      },
      {
        t: 'kv',
        k: 'Website',
        x: 'sportbridge.co.za',
      },
    ],
  },
  refunds: {
    title: 'Refund Policy',
    effective: '24 November 2026',
    updated: '24 November 2026',
    status: 'Draft for legal and operational review',
    blocks: [
      {
        t: 'h2',
        x: '1. Purpose and scope',
      },
      {
        t: 'p',
        x: 'This Refund Policy explains how refund, cancellation and payment-related requests are handled for subscriptions and other payments made directly to SportBridge through sportbridge.co.za or the SportBridge platform (the "Platform"). The Platform is operated by MAMOKOENA TECHNOLOGIES (PTY) LTD, registration number 2026/554866/07, trading as SportBridge ("SportBridge", "we", "us" or "our").',
      },
      {
        t: 'p',
        x: 'This Policy must be read with the SportBridge Terms and Conditions, Privacy Policy, the subscription package shown at checkout and any specific terms displayed for a transaction. If this Policy conflicts with a right that cannot lawfully be excluded under South African law, the applicable law will prevail.',
      },
      {
        t: 'h2',
        x: '2. Company and contact details',
      },
      {
        t: 'kv',
        k: 'Legal entity',
        x: 'MAMOKOENA TECHNOLOGIES (PTY) LTD',
      },
      {
        t: 'kv',
        k: 'Trading name',
        x: 'SportBridge',
      },
      {
        t: 'kv',
        k: 'Registration number',
        x: '2026/554866/07',
      },
      {
        t: 'kv',
        k: 'Registered office',
        x: 'The Parks Luxury Apartments, Block 32, Unit 1C, Riversands Boulevard, Riversands, Johannesburg, Gauteng, 1684, South Africa',
      },
      {
        t: 'kv',
        k: 'Website',
        x: 'sportbridge.co.za',
      },
      {
        t: 'kv',
        k: 'Email for refund requests',
        x: 'support@sportbridge.co.za',
      },
      {
        t: 'kv',
        k: 'Telephone',
        x: '081 707 0945',
      },
      {
        t: 'h2',
        x: '3. Subscriptions and platform access',
      },
      {
        t: 'p',
        x: 'SportBridge may offer paid subscription packages that provide access to platform features according to the package description presented at the time of purchase. Depending on the package, features may include organisation profiles, directory access, opportunity-related functionality and event-listing capabilities.',
      },
      {
        t: 'p',
        x: 'The applicable subscription price, billing frequency, start date, renewal terms, included features and any applicable taxes or fees must be displayed before payment is taken. Event listings are accessed through the relevant user type and subscription package.',
      },
      {
        t: 'p',
        x: 'No separate event-listing fee will be charged unless that fee is clearly disclosed before the user commits to the transaction. A subscription generally provides access for the paid subscription period. If a user chooses not to use the Platform after purchasing access, that fact alone does not automatically create a right to a refund, subject always to statutory rights and the circumstances described in this Policy.',
      },
      {
        t: 'h2',
        x: '4. Cancellation of a subscription',
      },
      {
        t: 'p',
        x: 'Users may request cancellation through the account settings where that functionality is available, or by emailing support@sportbridge.co.za from the email address associated with the account.',
      },
      {
        t: 'p',
        x: 'Unless the checkout terms or applicable law provide otherwise, a cancellation request will stop the next automatic renewal. The subscription will ordinarily remain active until the end of the current paid billing period, and the user may continue using the paid features until that date.',
      },
      {
        t: 'p',
        x: 'Cancellation does not automatically generate a refund for the unused portion of a billing period. However, SportBridge will consider refund requests in accordance with this Policy and applicable law. A cancellation request should be submitted before the next billing date to reduce the risk of a further renewal payment.',
      },
      {
        t: 'h2',
        x: '5. When a subscription refund may be considered',
      },
      {
        t: 'p',
        x: 'Subject to applicable law and the circumstances of the transaction, SportBridge may consider a full or partial refund where:',
      },
      {
        t: 'li',
        x: 'the same subscription payment was processed more than once;',
      },
      {
        t: 'li',
        x: 'a payment was taken in error or the amount charged differs from the amount clearly shown at checkout;',
      },
      {
        t: 'li',
        x: 'the user was charged after a cancellation had been validly processed and before any renewed service was supplied;',
      },
      {
        t: 'li',
        x: 'SportBridge is unable to provide the paid subscription service and cannot reasonably restore access within an appropriate period;',
      },
      {
        t: 'li',
        x: 'a material technical failure attributable to SportBridge prevents access to a material paid feature for a significant period and the issue cannot reasonably be remedied;',
      },
      {
        t: 'li',
        x: 'a refund or cancellation is required under applicable consumer protection legislation; or',
      },
      {
        t: 'li',
        x: 'other exceptional circumstances justify a full or partial refund at SportBridge’s discretion. Where a service issue can reasonably be fixed, SportBridge may first offer technical assistance, restoration of access or an appropriate extension or credit, provided this does not remove a consumer’s legal right to a refund or other remedy.',
      },
      {
        t: 'h2',
        x: '6. When a refund may not be available',
      },
      {
        t: 'p',
        x: 'To the extent permitted by law, a refund may not be available merely because:',
      },
      {
        t: 'li',
        x: 'the user changes their mind after the applicable statutory cancellation period has expired;',
      },
      {
        t: 'li',
        x: 'the user does not use the subscription or chooses not to access available features;',
      },
      {
        t: 'li',
        x: 'the user no longer needs the service or no longer wishes to participate;',
      },
      {
        t: 'li',
        x: 'the user did not review the package description, billing frequency or renewal terms displayed before purchase;',
      },
      {
        t: 'li',
        x: 'the user’s account is restricted or terminated because of their breach of the Terms and Conditions; or',
      },
      {
        t: 'li',
        x: 'the payment relates to a service already properly supplied and no statutory or contractual refund right applies. This section does not exclude any right to cancel, return, refund or obtain another remedy that a consumer has under applicable law, including where SportBridge has failed to provide the service as required.',
      },
      {
        t: 'h2',
        x: '7. Statutory cancellation and refund rights',
      },
      {
        t: 'p',
        x: 'Nothing in this Policy limits rights that consumers may have under the Consumer Protection Act 68 of 2008 (CPA), the Electronic Communications and Transactions Act 25 of 2002 (ECTA), or other applicable law.',
      },
      {
        t: 'p',
        x: 'For qualifying electronic transactions, section 44 of ECTA may provide a seven-day cooling-off right for services, subject to the statutory exclusions, including where the service began with the consumer’s consent before the end of that period. Where section 44 applies and a refund is due, ECTA provides for repayment within 30 days after cancellation.',
      },
      {
        t: 'p',
        x: 'ECTA also contains disclosure and transaction requirements. A consumer may have additional cancellation and refund rights if a supplier fails to comply with specified requirements. The CPA may provide further rights depending on the nature of the transaction, how it was marketed and the service supplied.',
      },
      {
        t: 'p',
        x: 'The application of these laws depends on the specific transaction and consumer. SportBridge will assess each request on its facts and will not apply a blanket ’no refunds’ rule where the law provides a remedy.',
      },
      {
        t: 'h2',
        x: '8. Event, programme and opportunity payments',
      },
      {
        t: 'p',
        x: 'SportBridge provides a platform through which authorised organisations may list events, programmes, trials, competitions, camps and other opportunities. The current subscription model is intended to provide event-listing functionality through the relevant organisation account, rather than charging an additional listing fee, unless a separate charge is clearly disclosed.',
      },
      {
        t: 'p',
        x: 'Where a user pays SportBridge directly for an event or programme, the applicable event-specific cancellation and refund terms will be displayed before payment. Where payment is made directly to an independent event organiser or third-party provider, that organiser or provider is responsible for its own cancellation and refund arrangements, subject to applicable law. SportBridge cannot promise a refund of money it did not receive or control.',
      },
      {
        t: 'p',
        x: 'SportBridge may assist users in contacting an organiser but does not guarantee that an organiser will approve a refund. Organisers using the Platform must provide clear, accurate event details and cancellation/refund terms before accepting registrations or payments.',
      },
      {
        t: 'h2',
        x: '9. How to request a refund',
      },
      {
        t: 'p',
        x: 'Send a refund request to support@sportbridge.co.za with the subject line Refund Request. Please include:',
      },
      {
        t: 'li',
        x: 'the full name and email address linked to the SportBridge account;',
      },
      {
        t: 'li',
        x: 'the subscription or transaction reference, if available;',
      },
      {
        t: 'li',
        x: 'the date and amount of the payment;',
      },
      {
        t: 'li',
        x: 'the payment method used (do not send full card numbers, passwords or PINs);',
      },
      {
        t: 'li',
        x: 'a clear explanation of the reason for the request; and',
      },
      {
        t: 'li',
        x: 'relevant supporting information, such as a receipt, invoice, payment confirmation or screenshots of an error. SportBridge may request reasonable additional information to verify the transaction and the identity or authority of the person making the request. For a minor’s account, a parent or legal guardian may need to submit or approve the request.',
      },
      {
        t: 'h2',
        x: '10. Review and decision',
      },
      {
        t: 'p',
        x: 'SportBridge will acknowledge a complete refund request within a reasonable period and aim to provide an outcome within 10 business days after receiving the information reasonably required to assess it. More complex cases may take longer; SportBridge will communicate any material delay.',
      },
      {
        t: 'p',
        x: 'Each request will be assessed fairly, taking into account the transaction, the service supplied, any technical issue, the subscription terms, the evidence provided and applicable law. If a request is declined, SportBridge will provide a brief explanation and information about how the user may raise the matter further.',
      },
      {
        t: 'p',
        x: 'Any discretionary refund, credit or account adjustment in one case does not create an automatic entitlement to the same outcome in another case.',
      },
      {
        t: 'h2',
        x: '11. How approved refunds are paid',
      },
      {
        t: 'p',
        x: 'Where possible, approved refunds will be returned to the original payment method. The time taken for the funds to appear may depend on the payment provider or financial institution. SportBridge will initiate the refund within a reasonable period after approval and in all cases within any applicable statutory deadline.',
      },
      {
        t: 'p',
        x: 'If the original payment method is unavailable or the payment provider cannot process the refund to it, SportBridge may request verified alternative payment details or agree another lawful refund method. SportBridge will not ask users to disclose passwords, PINs or full card security details.',
      },
      {
        t: 'p',
        x: 'SportBridge will not deduct an administrative or cancellation fee from a refund where such deduction is prohibited by law. Any permitted deduction must be lawful, disclosed where required and reasonably connected to the transaction.',
      },
      {
        t: 'h2',
        x: '12. Failed, duplicate or unauthorised payments',
      },
      {
        t: 'p',
        x: 'If you believe a payment was duplicated, incorrectly charged or unauthorised, contact support@sportbridge.co.za promptly and contact your bank or payment provider where appropriate. SportBridge may temporarily investigate or restrict a transaction to protect the account and prevent fraud.',
      },
      {
        t: 'p',
        x: 'Users should not share passwords, one-time PINs, full card details or online banking credentials with anyone claiming to process a refund.',
      },
      {
        t: 'h2',
        x: '13. Free features and promotional access',
      },
      {
        t: 'p',
        x: 'There is no monetary refund for a free feature, free trial or promotional access for which no payment was made. If a free trial converts to a paid subscription, the conversion date, price and renewal terms must be clearly disclosed before the user is charged.',
      },
      {
        t: 'p',
        x: 'Any cancellation or refund rights under applicable law remain unaffected.',
      },
      {
        t: 'h2',
        x: '14. Chargebacks and payment disputes',
      },
      {
        t: 'p',
        x: 'If you dispute a payment with your bank or payment provider, SportBridge may provide relevant transaction records to the provider to investigate the dispute. Where a chargeback is initiated, access to the relevant paid features may be temporarily restricted while the payment status is unresolved, provided this is done lawfully and fairly.',
      },
      {
        t: 'p',
        x: 'Please contact SportBridge first where possible so that we can investigate and attempt to resolve a billing issue. This does not prevent you from exercising rights through your bank, payment provider or a competent regulator.',
      },
      {
        t: 'h2',
        x: '15. Complaints and escalation',
      },
      {
        t: 'p',
        x: 'If you are dissatisfied with a refund decision or the handling of your request, reply to the original support correspondence or email support@sportbridge.co.za with the subject line Refund Complaint – Review Request. Include the original request reference and explain what outcome you are seeking.',
      },
      {
        t: 'p',
        x: 'Nothing in this Policy prevents a consumer from approaching a competent regulator, tribunal or court or exercising any other remedy available under South African law.',
      },
      {
        t: 'h2',
        x: '16. Changes to this policy',
      },
      {
        t: 'p',
        x: 'SportBridge may update this Policy to reflect changes in its subscription packages, payment processes, platform functionality or applicable law. The current version will be published on sportbridge.co.za with its effective date. Material changes will be communicated where required by law.',
      },
      {
        t: 'h2',
        x: '17. Contact details',
      },
      {
        t: 'p',
        x: 'MAMOKOENA TECHNOLOGIES (PTY) LTD trading as SportBridge',
      },
      {
        t: 'kv',
        k: 'Company registration number',
        x: '2026/554866/07',
      },
      {
        t: 'kv',
        k: 'Email',
        x: 'support@sportbridge.co.za',
      },
      {
        t: 'kv',
        k: 'Telephone',
        x: '081 707 0945',
      },
      {
        t: 'kv',
        k: 'Registered office',
        x: 'The Parks Luxury Apartments, Block 32, Unit 1C, Riversands Boulevard, Riversands, Johannesburg, Gauteng, 1684, South Africa',
      },
      {
        t: 'kv',
        k: 'Website',
        x: 'sportbridge.co.za',
      },
    ],
  },
  safety: {
    title: 'Safety & Child Protection',
    effective: '8 December 2026',
    updated: '8 December 2026',
    status: 'Draft for legal and operational review',
    blocks: [
      { t: 'h2', x: '1. Purpose and scope' },
      {
        t: 'p',
        x: 'This Safety and Child Protection Policy sets out the principles and minimum standards that apply to the use of SportBridge by children, parents and guardians, coaches, sporting organisations, event organisers, individuals and other platform users. It is intended to help create a safe, respectful and inclusive digital and sporting environment.',
      },
      {
        t: 'p',
        x: 'This Policy applies to activity on the SportBridge website and platform, including profiles, directories, opportunities, programmes, events, applications, messaging, content uploads and interactions arranged through the Platform. It should be read together with the SportBridge Terms and Conditions and Privacy Policy.',
      },
      {
        t: 'p',
        x: 'SportBridge is a digital platform that facilitates connections. It is not, unless expressly agreed in writing, the organiser or supervisor of an independently operated training session, event, programme, trial or sporting activity.',
      },
      { t: 'h2', x: '2. Child-safe principles' },
      {
        t: 'li',
        x: "The best interests, dignity, safety and wellbeing of children must be a primary consideration in decisions affecting them.",
      },
      {
        t: 'li',
        x: "Children must be treated fairly and respectfully, without discrimination, intimidation, exploitation, bullying or abuse.",
      },
      {
        t: 'li',
        x: 'Children should be able to participate in sport and use the Platform in an age-appropriate way, with appropriate adult support and safeguards.',
      },
      {
        t: 'li',
        x: "Personal information, images, videos, location details and contact information about children must be handled carefully and only for authorised, legitimate purposes.",
      },
      {
        t: 'li',
        x: "Concerns about a child's safety must be taken seriously, documented appropriately and escalated without delay.",
      },
      { t: 'h2', x: '3. Age, registration and parental consent' },
      {
        t: 'p',
        x: 'A user must provide accurate age and account information. Where a user is under 18, registration and access to relevant Platform features must be subject to the required parent or legal guardian approval and verification process.',
      },
      {
        t: 'p',
        x: "A parent or legal guardian who approves a minor's registration confirms that they have legal authority to do so and accepts responsibility for appropriate oversight of the child's use of the Platform.",
      },
      {
        t: 'li',
        x: 'SportBridge must not activate a minor account until the applicable parental approval and verification process is operational.',
      },
      {
        t: 'li',
        x: "SportBridge may request reasonable evidence of a parent's or guardian's identity and authority, and may restrict access where consent cannot be confirmed.",
      },
      {
        t: 'li',
        x: 'Parents and guardians should keep their contact details current, review available privacy settings and promptly raise concerns.',
      },
      {
        t: 'p',
        x: 'The exact age-verification, consent capture, record-retention and withdrawal process must be documented and implemented before minor accounts are enabled. Consent must not be treated as a substitute for other safety controls.',
      },
      { t: 'h2', x: '4. Profiles, photographs and personal information' },
      {
        t: 'li',
        x: 'Profiles belonging to minors should be private by default. Public visibility must not be enabled unless the required authorisation and safeguards are in place.',
      },
      {
        t: 'li',
        x: "Do not publish a child's full address, live location, personal telephone number, school timetable, travel routine or other information that could expose the child to risk.",
      },
      {
        t: 'li',
        x: "A user or organisation must have the necessary authority and permission before uploading or sharing a child's photograph, video, name, performance information or other personal information.",
      },
      {
        t: 'li',
        x: 'Images and videos must not be sexualised, humiliating, discriminatory, exploitative or otherwise inappropriate.',
      },
      {
        t: 'p',
        x: 'SportBridge and users must handle personal information in accordance with applicable South African privacy and child-protection laws, including the Protection of Personal Information Act 4 of 2013 (POPIA), where applicable. Further details must be set out in the SportBridge Privacy Policy.',
      },
      { t: 'h2', x: '5. Communication and online interactions' },
      {
        t: 'li',
        x: 'Users must not groom, exploit, threaten, harass, bully, intimidate or manipulate a child, or attempt to move a child into secret or unauthorised communication.',
      },
      {
        t: 'li',
        x: 'Adults must communicate with minors only for legitimate sporting or safeguarding purposes and through authorised channels, with appropriate parent or guardian visibility or involvement.',
      },
      {
        t: 'li',
        x: 'Users must not request or send sexual content, intimate images, passwords, financial details or unnecessary sensitive information involving a child.',
      },
      {
        t: 'li',
        x: 'Where messaging features are available, SportBridge should implement suitable reporting, moderation, access-control and record-preservation procedures.',
      },
      {
        t: 'p',
        x: 'SportBridge does not supervise every interaction in real time. Users should report suspicious, abusive or unsafe behaviour immediately using available reporting tools or by contacting support@sportbridge.co.za.',
      },
      { t: 'h2', x: '6. Coaches, organisations and event providers' },
      {
        t: 'p',
        x: 'Coaches, clubs, academies, schools, federations, programme providers, event organisers and other organisations are responsible for the safety and supervision of children participating in activities they operate.',
      },
      {
        t: 'li',
        x: 'Organisations must appoint an appropriate safeguarding contact or responsible person for activities involving children.',
      },
      {
        t: 'li',
        x: 'Organisations must take reasonable steps to verify the identity, suitability, qualifications and relevant experience of coaches, staff, volunteers and other adults who work with children.',
      },
      {
        t: 'li',
        x: 'Organisations must comply with applicable legal requirements for screening and vetting, including any requirements relating to persons whose names appear in relevant child-protection or sex-offender registers.',
      },
      {
        t: 'li',
        x: 'Organisations must maintain appropriate supervision ratios, safe facilities, risk assessments, emergency arrangements and procedures for collection, transport and handover of children.',
      },
      {
        t: 'li',
        x: 'Organisations must obtain required parental permissions for participation, medical assistance, travel, photography and publication of content.',
      },
      {
        t: 'li',
        x: 'Event and programme listings must accurately describe age groups, eligibility, venue, supervision arrangements, costs, equipment requirements and relevant safety information.',
      },
      {
        t: 'p',
        x: "A SportBridge profile, listing or verification indicator is not a guarantee of an organisation's safeguarding standards, a coach's suitability or the safety of an activity. Organisations remain responsible for their own compliance and operations.",
      },
      { t: 'h2', x: '7. Safety at training, events and programmes' },
      {
        t: 'p',
        x: 'Before a child participates, parents or guardians should independently confirm the organiser, venue, activity, supervision arrangements, transport plan, emergency contact, insurance position and any relevant medical or accessibility requirements.',
      },
      {
        t: 'li',
        x: 'Organisers should conduct and retain activity-specific risk assessments and ensure that facilities and equipment are suitable and maintained.',
      },
      {
        t: 'li',
        x: 'Children must not be left without appropriate supervision or released to an unauthorised person.',
      },
      {
        t: 'li',
        x: 'There must be a clear process for responding to injury, illness, missing children, severe weather, unsafe conduct and other emergencies.',
      },
      {
        t: 'li',
        x: 'Where transport or accommodation is arranged, the organiser must communicate the arrangements and obtain all required permissions.',
      },
      {
        t: 'p',
        x: 'SportBridge does not provide medical advice or emergency services. In an emergency, contact the appropriate emergency services and the responsible organiser immediately.',
      },
      { t: 'h2', x: '8. Prohibited conduct' },
      {
        t: 'p',
        x: 'The following conduct is prohibited on the Platform and in interactions arranged through it:',
      },
      {
        t: 'li',
        x: 'Child abuse, neglect, grooming, sexual exploitation, trafficking, coercion or any other form of exploitation.',
      },
      {
        t: 'li',
        x: 'Bullying, cyberbullying, harassment, threats, discrimination, humiliation or retaliation against a child or person reporting a concern.',
      },
      {
        t: 'li',
        x: 'Unauthorised private contact with a minor, requests for secrecy, inappropriate gifts or attempts to isolate a child.',
      },
      {
        t: 'li',
        x: 'Sharing, requesting, storing or distributing sexual, intimate or exploitative images or content involving a child.',
      },
      {
        t: 'li',
        x: "Misrepresenting identity, qualifications, affiliation, authority or the purpose of contact with a child.",
      },
      {
        t: 'li',
        x: "Publishing a child's personal information or images without the necessary authority or in a way that creates a safety risk.",
      },
      { t: 'h2', x: '9. Reporting a safeguarding concern' },
      {
        t: 'p',
        x: 'Anyone who becomes aware of suspected abuse, exploitation, grooming, harassment, unsafe conduct, missing-child concerns or another child-protection risk should report it promptly.',
      },
      {
        t: 'p',
        x: 'Reports to SportBridge may be sent to support@sportbridge.co.za or made through an available in-platform reporting function. Include, where safe and appropriate, the account or listing involved, a description of the concern, relevant dates and times, and any supporting evidence. Do not investigate the allegation yourself or confront a suspected offender if doing so could increase risk.',
      },
      {
        t: 'li',
        x: "If a child is in immediate danger, contact emergency services or the South African Police Service and the child's responsible parent, guardian or safeguarding authority. Do not wait for a Platform response.",
      },
      {
        t: 'li',
        x: 'Where a report indicates that a child may need care or protection, the matter should be escalated to the appropriate statutory child-protection authority or professional in accordance with applicable law.',
      },
      {
        t: 'li',
        x: 'Reports should be handled sensitively, confidentially and on a need-to-know basis, while recognising that information may need to be shared with authorities to protect a child or comply with the law.',
      },
      {
        t: 'p',
        x: 'SportBridge should acknowledge and assess reports as soon as reasonably practicable, take proportionate interim measures where necessary, preserve relevant records and document the outcome. No person should be penalised for making a genuine report in good faith.',
      },
      { t: 'h2', x: '10. Response, moderation and account actions' },
      {
        t: 'p',
        x: 'Depending on the nature and seriousness of a concern, SportBridge may remove content, restrict messaging or profile visibility, suspend or terminate an account, pause a listing, preserve relevant records, request further information or refer the matter to an appropriate authority.',
      },
      {
        t: 'p',
        x: "SportBridge may take urgent protective action before completing an investigation where reasonably necessary to protect a child, another user or the Platform. Any review must be handled fairly and consistently with applicable law.",
      },
      {
        t: 'p',
        x: 'SportBridge is not a substitute for law enforcement, statutory child-protection services, medical care or professional counselling.',
      },
      { t: 'h2', x: '11. Confidentiality, records and privacy' },
      {
        t: 'p',
        x: 'Safeguarding reports and related records must be accessed only by authorised personnel and retained securely for as long as necessary for the purpose for which they were collected, subject to legal, regulatory and legitimate record-retention requirements.',
      },
      {
        t: 'p',
        x: 'Information about a child or a safeguarding allegation must not be disclosed publicly or shared informally. Any disclosure to a parent, guardian, organisation, regulator or law-enforcement body must be assessed carefully and made where authorised or required.',
      },
      {
        t: 'p',
        x: "SportBridge must align its safeguarding record-handling practices with its Privacy Policy, POPIA obligations and any applicable legal reporting or record-preservation duties.",
      },
      { t: 'h2', x: '12. Responsibilities of parents and guardians' },
      {
        t: 'li',
        x: "Provide accurate information and the required consent for the child's account and participation.",
      },
      {
        t: 'li',
        x: 'Explain safe online behaviour and encourage the child to report uncomfortable or inappropriate interactions.',
      },
      {
        t: 'li',
        x: 'Review profile visibility, contact permissions and content before approving publication.',
      },
      {
        t: 'li',
        x: 'Confirm the identity and arrangements of coaches, organisations, venues and event providers before participation.',
      },
      {
        t: 'li',
        x: 'Keep emergency contact and relevant medical information current with the responsible organiser, sharing only what is necessary.',
      },
      {
        t: 'li',
        x: 'Report concerns promptly and seek appropriate professional or statutory assistance where needed.',
      },
      { t: 'h2', x: '13. Training, review and policy ownership' },
      {
        t: 'p',
        x: 'SportBridge should ensure that personnel who receive or handle safeguarding reports understand this Policy, confidentiality expectations, escalation routes and the limits of their role. Relevant staff and contractors should receive periodic safeguarding awareness training.',
      },
      {
        t: 'p',
        x: 'This Policy should be reviewed at least annually and whenever there is a material change to Platform functionality, applicable law, safeguarding practice or a serious incident. Organisations using SportBridge should maintain their own child-protection policies and activity-specific procedures.',
      },
      {
        t: 'kv',
        k: 'Policy owner',
        x: 'MAMOKOENA TECHNOLOGIES (PTY) LTD trading as SportBridge',
      },
      {
        t: 'kv',
        k: 'Queries and reports',
        x: 'support@sportbridge.co.za | 081 707 0945',
      },
      { t: 'h2', x: '14. Legal and operational framework' },
      {
        t: 'p',
        x: "This Policy is intended to operate consistently with applicable South African law, including the Children's Act 38 of 2005, the Protection of Personal Information Act 4 of 2013 and other applicable laws and regulations. The precise legal duties depend on the facts, the role of each party and the applicable statutory provisions.",
      },
      {
        t: 'p',
        x: "This document is a platform-level policy and does not replace an organisation's own safeguarding policy, a school's child-protection procedures, an event-specific safety plan or professional legal advice.",
      },
    ],
  },
};
