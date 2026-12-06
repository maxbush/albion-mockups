import type { Dictionary } from "./types";

export const en: Dictionary = {
  meta: {
    title: "British Education Consultancy in Oxford | ALBION Oxford",
    description:
      "Oxford consultancy for UK school and university admissions, Oxbridge, tutoring, MBA and executive study. Start with a short form.",
  },

  site: {
    stages: [
      {
        id: "prep",
        numeral: "I",
        title: "Assessment and route",
        short: "Where the child stands, and what is realistic.",
        text: "Subject assessments, the APT test and an evaluation of cognitive load using ALBION's own method (ACLP) show how a child compares with British peers, where their strengths lie and what needs work. The result is a personalised roadmap: suitable types of school, entry points and a preparation plan.",
      },
      {
        id: "school",
        numeral: "II",
        title: "School",
        short: "Boarding or day.",
        text: "A shortlist of boarding and day schools matched to the child's profile, with the reasoning behind each choice. Preparation for entrance exams at 7+, 8+, 11+, 13+ and 16+, and for interviews.",
      },
      {
        id: "exams",
        numeral: "III",
        title: "Preparation and guardianship",
        short: "GCSE, A-Level, IB and a guardian in the UK.",
        text: "Our tutors prepare students for GCSE, A-Level and IB. Guardianship, in which ALBION formally represents the parents in the UK, is offered primarily to students whose admission we supported, and places are limited.",
      },
      {
        id: "university",
        numeral: "IV",
        title: "University",
        short: "UCAS, Oxbridge, the USA and Europe.",
        text: "We help choose the course and university that fit the student's academic profile and future career, and prepare the application, admissions tests and interviews.",
      },
      {
        id: "postgrad",
        numeral: "V",
        title: "Master's, MBA, executive",
        short: "The next step for adults.",
        text: "For recent graduates, for those who graduated many years ago, and for working professionals choosing their next step: master's and doctoral study, business education and executive programmes.",
      },
    ],
    stageOptions: [
      { value: "prep", label: "Assessment and route" },
      { value: "school", label: "School" },
      { value: "exams", label: "Preparation: GCSE, A-Level, IB" },
      { value: "university", label: "University" },
      { value: "postgrad", label: "Master's, MBA, executive" },
      { value: "unsure", label: "Not sure yet" },
    ],
    destinationOptions: [
      { value: "uk", label: "United Kingdom" },
      { value: "oxbridge", label: "Oxbridge" },
      { value: "europe", label: "Europe" },
      { value: "usa", label: "USA" },
      { value: "undecided", label: "Undecided" },
    ],
  },

  header: {
    navAria: "Main menu",
    mobileNavAria: "Menu",
    cta: "Book a consultation",
    ctaShort: "Consultation",
    openMenu: "Open menu",
    closeMenu: "Close menu",
    openSection: "Open",
    sectionMenu: "Section menu",
    langSwitch: "Language",
    brandAria: "ALBION, home",
    skip: "Skip to content",
  },

  hero: {
    eyebrow: "Oxford · Personalised education consultancy",
    title1: "British education,",
    title2: "from primary school",
    title3: "to postgraduate and executive programmes",
    lead: "An Oxford education consultancy supporting admission to UK independent schools and universities, preparing students for examinations with our own tutors, and guiding adult clients through applications to master's, MBA and executive education programmes.",
    leadMore: "One team supports you throughout the entire journey.",
    cta1: "Describe your situation",
    cta2: "See the route",
    proofNum: "96%",
    proofText: "of students secure a place at their chosen school",
    scroll: "Scroll",
    arrival: "The route begins here.",
    arrivalSub: "",
    imgAlt: "Watercolour: an Oxford quad with its gatehouse tower in morning haze",
  },

  trust: {
    aria: "Trust and results",
    onGoogle: "on Google",
    stats: [
      {
        n: "3,000+",
        cap: "hours of tuition a year",
      },
    ],
  },

  manifesto: {
    label: "Principle",
    title: "Each decision shapes the next,",
    titleEm: "so we plan the whole route.",
    p1: "The school determines the subjects, the subjects set the direction, the direction narrows the choice of university, and the university shapes the professional path that follows.",
    p2: "A tailored approach is combined with analytical assessment and strategic planning. Before proposing a plan, we evaluate the academic profile, the requirements of each institution and the family's long-term objectives, and only then set out the actions and deadlines.",
    p3: "Alternative options are planned in advance: a single offer is not a plan.",
  },

  route: {
    label: "The route",
    title: "One journey,",
    titleEm: "five stages",
    intro:
      "Each stage builds on the one before: decisions at every step draw on what we already know about the student.",
    stagePrefix: "Stage",
    linksAria: "Sections of the {title} stage",
    coda: "You can join at any stage.",
    codaCta: "Discuss your stage",
  },

  method: {
    label: "How we work",
    title: "Analysis first,",
    titleEm: "then a plan",
    lead: "We work in four steps, and you know them from the outset. As a guide, a university admissions consultation with a written report costs £350, and a full programme starts from £6,000. The final fee depends on the destination and the number of stages.",
    steps: [
      {
        n: "I",
        title: "Academic assessment",
        text: "A comprehensive assessment: online diagnostics in four subjects with our teachers, the APT test and a two-hour evaluation of cognitive load using ALBION's ACLP method. It shows where the child stands against British peers, where the gaps are and what is realistic.",
      },
      {
        n: "II",
        title: "A plan with dates",
        text: "Following the assessment, we draw up a plan with clear deadlines: stages, examinations, documents and alternative options. Every school or university on the shortlist comes with a written rationale explaining why it suits your child.",
      },
      {
        n: "III",
        title: "Preparation and documents",
        text: "Our tutors prepare students for ISEB, UKiset, CAT4, LNAT, TARA, TMUA and interviews, and the lesson plan changes whenever the admissions plan does. The same team works on the application documents: the motivation letter and, where required, a portfolio.",
      },
      {
        n: "IV",
        title: "The decision",
        text: "When offers arrive, we help you compare them and reach a considered decision before replying to any school or university, and then to meet the conditions of the offer and prepare for the start of studies.",
      },
    ],
    cta1: "Describe your situation in the form",
    cta2: "Fees and what each phase includes",
    imgAlt: "Watercolour: a view through stone arches onto a college quad with a tree and lawn",
  },

  difference: {
    label: "How ALBION differs",
    title: "Four principles",
    titleEm: "of our work",
    lead: "They underpin every engagement, from the first consultation to enrolment.",
    items: [
      {
        n: "I",
        word: "Oxford-based",
        text: "We are based in Oxford and know the British education system from the inside: we visit schools and universities regularly and follow every change in admissions rules.",
      },
      {
        n: "II",
        word: "Independent",
        text: "We receive no commission from schools or universities. When we say a school is right for your child, that is our independent professional judgement, not a paid recommendation.",
      },
      {
        n: "III",
        word: "One team",
        text: "Consultants, mentors, tutors and guardians work within one company. A child is never passed from one contractor to another, and each stage builds on the results of the last.",
      },
      {
        n: "IV",
        word: "Honest about chances",
        text: "We assess chances realistically and discuss them openly, even when it is not what a family hopes to hear. The admissions decision rests with the school or university; our task is to build the strongest possible application and to plan alternatives in advance.",
      },
    ],
  },

  adults: {
    label: "For adults",
    title: "Education",
    titleEm: "for adults",
    lead: "Master's degrees, doctorates, MBAs and executive programmes. We analyse the candidate's profile, build the application strategy and prepare the documents and interviews, so that your application to leading universities and business schools is as strong as it can be.",
    cta: "Discuss a programme",
  },

  offers: {
    label: "Our families",
    title: "Where our students",
    titleEm: "go on to study",
    lead: "Schools and universities where our students study or have studied.",
    universities: "Universities",
    schools: "Schools",
  },

  team: {
    label: "The team",
    cap: "tutors across time zones",
    title: "Who does",
    titleEm: "the work",
    lead: "Two co-founders, an Academic Director, a Head of Business Development, a Head of Tutor Recruitment, and our education consultants and mentors. Full profiles are on the team page.",
    leadershipAria: "Core team",
    tutorsLabel: "Tutors",
    tutorsAria: "Tutors",
    nameLabel: "Name",
    roleLabel: "Role",
    roles: [
      "Co-founder · Universities and tuition",
      "Co-founder · Schools and guardianship",
      "Academic Director",
      "Head of Business Development",
      "Head of Tutor Recruitment",
      "Education Consultant",
    ],
    tutorRole: "Tutor",
    resultsLabel: "The numbers",
    results: [
      { n: "100%", cap: "of clients receive an offer from at least one Russell Group university" },
      { n: "3 in 4", cap: "of our Oxford candidates were invited to interview in the last admissions cycle" },
      { n: "10+", cap: "adult clients completed programmes at Saïd Business School in the past year" },
    ],
    linkTeam: "Meet the team",
    linkResults: "Figures and results",
    linkTestimonials: "Reviews",
    linkTutors: "About the tutors",
  },

  testimonials: {
    label: "Client reviews",
    title: "What families",
    titleEm: "say",
    score: "5.0",
    scoreCap: "rating on Google",
    linkGoogle: "Reviews on Google",
    linkReviews: "About these reviews",
    note: "Excerpts from reviews on our public Google profile.",
    reviews: [
      {
        text: "Huge thank you to the ALBION team for helping my daughter prepare to get into one of the top 2% schools in the UK, she performed brilliantly and got the offer.",
        by: "Anastasia K.",
        source: "Google",
      },
      {
        text: "After the consultation, we had a much clearer understanding of the education pathways in the UK and the options available to us.",
        by: "Alexandra L.",
        source: "Google",
      },
      {
        text: "Anfisa and her team do an absolutely stellar job!",
        by: "Kseniya O.",
        source: "Google",
      },
      {
        text: "We had a very good experience with the team.",
        by: "Daria S.",
        source: "Google",
      },
    ],
  },

  openDay: {
    label: "Open days",
    title: "Which colleges",
    titleEm: "to see first",
    lead: "Oxford has more than 30 colleges, each with its own admissions tutors, open days and timetable, while departments hold subject events separately. It is impossible to see everything in one visit, so it matters to decide in advance what to see first. We plan open day visits and accompany families on them — a separate page explains how the service works.",
    details: [
      "A sense of a college's academic environment",
      "Time with admissions staff",
      "Demonstration interviews",
      "Subject events run by departments",
    ],
    cta: "How the service works",
    events: "All events",
    resources: "Worth reading:",
    guideParents: "Parents' guide",
    guideInterview: "Interview guide",
    imgAlt: "Watercolour: a flowering tree and lawn seen through a stone college arch",
  },

  resources: {
    label: "Resources",
    title: "Three guides",
    titleEm: "for families",
    lead: "Our guides are available on the site and explain how the admissions process works. Dates and requirements change, so please confirm them with the school, university or test provider.",
    imgAlt: "Watercolour: a spreading tree on a lawn before an Oxford college tower",
    listAria: "Guides",
    cards: [
      {
        n: "01",
        title: "Parents' guide",
        text: "Prep and senior schools, boarding and day, entry points at 7+, 11+, 13+ and 16+, and the route from assessment to guardianship.",
        key: "parentsGuide",
      },
      {
        n: "02",
        title: "Entrance tests guide",
        text: "What the ISEB Pre-Test, CAT4, UKiset and Common Entrance are for, and which admissions tests universities require for each course.",
        key: "testsGuide",
      },
      {
        n: "03",
        title: "Interview guide",
        text: "What school interviewers look for, and how Oxford and Cambridge interviews differ.",
        key: "interviewGuide",
      },
    ],
    hub: "All resources",
  },

  nextStep: {
    label: "What comes next",
    title: "After",
    titleEm: "the offer",
    lead: "Offers are often conditional on final grades, so our work does not end with the offer letter: we support the student until the conditions are met and studies begin. After the first degree, we can continue together towards a master's, a doctorate or an MBA.",
    cta: "Discuss the next step in the form",
    caption: "Each stage leads into the next",
  },

  consultation: {
    label: "Consultation",
    title: "How the conversation",
    titleEm: "begins",
    lead: "Tell us who is applying, where and by when. We will contact you to arrange an initial consultation, at which we will decide together where best to begin.",
    submit: "Book a consultation",
    imgAlt: "Watercolour: a college garden in flower before stone buildings",
  },

  contact: {
    rows: [
      {
        key: "email",
        term: "Email",
      },
      {
        key: "phone",
        term: "Telephone",
      },
      {
        key: "office",
        term: "Office",
      },
      {
        key: "format",
        term: "Consultation format and fee",
      },
    ],
  },

  form: {
    step1: {
      kicker: "Step 1 of 2",
      title: "Who is applying",
    },
    step2: {
      kicker: "Step 2 of 2",
      title: "How to reach you",
    },
    audienceLegend: "Who is the education for",
    audienceOptions: [
      {
        value: "child",
        label: "My child",
      },
      {
        value: "self",
        label: "Myself",
      },
    ],
    ageLegend: "Student's age",
    ageOptions: ["7–8", "9–10", "11–13", "14–16", "17–18"],
    stage: "What you are looking for",
    stageChildOptions: [
      { value: "school", label: "School admission" },
      { value: "assessment", label: "Academic assessment" },
      { value: "tutor", label: "Tutoring" },
      { value: "university", label: "University admission" },
      { value: "other", label: "Something else" },
    ],
    stageSelfOptions: [
      { value: "masters", label: "Master's" },
      { value: "phd", label: "PhD" },
      { value: "mba", label: "MBA / business education" },
      { value: "tutor", label: "Tutoring" },
      { value: "other", label: "Something else" },
    ],
    year: "Which year are you planning to start?",
    next: "Continue",
    back: "Back",
    name: "Your name",
    studentName: "Student's first and last name (optional)",
    channelLegend: "How would you like us to reach you",
    channelOptions: [
      {
        value: "call",
        label: "Phone call",
      },
      {
        value: "messenger",
        label: "Messenger",
      },
      {
        value: "email",
        label: "Email",
      },
    ],
    phone: "WhatsApp or Telegram @handle",
    email: "Email",
    optional: "optional",
    messageConsultation: "A few words about your situation (optional)",
    messageOpenDay: "Which courses and colleges interest you (optional)",
    company: "Company",
    consentPre: "I agree that ALBION may contact me about this enquiry and process the details provided.",
    consentLinkText: "Privacy policy",
    sending: "Sending…",
    sendingNote: "Sending your enquiry…",
    requiredNote: "We will reach you the way you chose.",
    successTitle: "Thank you, your enquiry has been received.",
    successBody: "We will be in touch at the contacts you left to arrange a consultation time.",
    successTitleOpenDay: "Enquiry received.",
    successBodyOpenDay: "We will be in touch to talk through which colleges to visit, and when.",
    handoffTitle: "Your enquiry email is ready.",
    handoffBody: "Your email application should have opened with the enquiry already filled in. Check the text and press send — it will go directly to ALBION. If it did not open, use the button below.",
    handoffCta: "Open the email again",
    another: "Fill in the form again",
    errors: {
      form: "Unknown enquiry type.",
      audience: "Please say who the education is for.",
      age: "Please choose the student's age.",
      stage: "Please choose what you are looking for.",
      year: "Please tell us the year you are planning to start.",
      parentName: "Please tell us your name.",
      studentName: "Please write the student's name.",
      channel: "Please choose how we should reach you.",
      phone: "Please check the phone or messenger handle.",
      email: "Please check the email address.",
      contact: "Please leave a phone number or handle for the channel you chose.",
      consent: "We need your consent to reply.",
    },
  },

  consultPage: {
    metaTitle: "Consultation",
    metaDescription:
      "Book a consultation with ALBION: tell us where your child is now, and we will suggest a time to talk.",
    crumb: "Consultation",
    eyebrow: "Consultation",
    howLabel: "How it works",
    steps: [
      { n: "I", title: "The enquiry", text: "You briefly tell us where the child is now and what worries you." },
      { n: "II", title: "Getting in touch", text: "We contact you at the details you left and agree a time." },
      {
        n: "III",
        title: "The first consultation",
        text: "We work out where the child stands and which next step of the route is the right one.",
      },
    ],
  },

  sectionPage: {
    homeCrumb: "Home",
    eyebrow: "Section",
    journalNote: "Journal articles",
    journalHint: "in preparation",
  },

  slugPage: {
    homeCrumb: "Home",
    details: {
      contact: ["Email", "Telephone", "Oxford office", "Working hours"],
      pricing: ["First consultation", "Stage-by-stage support", "Formats and packages"],
      team: ["Consultant profiles", "Tutors", "Guardians"],
      results: ["Admissions across the route", "Route outcomes"],
      testimonials: ["Family testimonials"],
      media: ["Publications", "Interviews and talks"],
      webinars: ["Schedule", "Recordings of past meetings"],
      "parents-guide": ["What the guide covers", "Where to read it"],
      "tests-guide": ["What the guide covers", "Where to read it"],
      "interview-guide": ["What the guide covers", "Where to read it"],
    } as Record<string, string[]>,
    defaultDetails: ["What the support covers", "Formats and timelines", "Fees"],
    stageLabel: "Part of the stage",
    stageKicker: "Place on the route",
    seeRoute: "See the whole route",
    sectionDetails: "Section details",
    sectionHint: "section content in preparation",
    discuss: "Let's talk through your situation",
    moreIn: "More in {section}",
    readMore: "In this section",
    openDay: {
      eyebrow: "Consulting · universities",
      title1: "Open",
      titleEm: "days",
      coversLabel: "What is included",
      covers: [
        "A visit plan: which colleges and faculties to see first.",
        "A feel for a college's academic environment and its subject events.",
        "Time with admissions staff.",
        "Demonstration interviews: how the interview works and what to expect from it.",
      ],
      regLabel: "Enquiry",
      regTitle: "Plan the visits",
      regLead: "Tell us which course or subject interests you, and we will prepare a visit plan.",
      submit: "Plan the visits",
    },
    tutors: {
      rosterLabel: "The roster",
      rosterAria: "ALBION tutors",
      subjectLabel: "Subject",
      note: "The roster flexes to each family's brief: shown here is part of the team, and the full list and profiles are on the team page.",
      boxTitle: "We match the tutor to the brief",
      boxLead: "Subject, level and format decide the fit, and the profile and recommendations follow.",
    },
  },

  consultCta: {
    label: "Consultation",
    title: "Let's discuss your route",
    lead: "A first consultation to see where the child is now and which next step is the right one.",
    cta: "Book a consultation",
  },

  footer: {
    tag: "Education consultancy in Oxford for families and adult clients: British schools, universities, MBA and executive programmes.",
    cta: "Book a consultation",
    email: "Email",
    tel: "Telephone",
    office: "Office",
    follow: "Follow us",
    reviewsLabel: "Client reviews",
    navAria: "Site sections",
    openDay: "Open days",
    contact: "Contact",
    rights: "© ALBION",
    privacy: "Privacy policy",
    company: "Company details",
    cookies: "Cookie settings",
    certified: "Certified consultants",
  },

  consent: {
    title: "Cookies on this site",
    text: "We use strictly necessary cookies to make the site work, and we would like to set analytics cookies (Google Analytics and Yandex Metrica) to understand how the site is used. Analytics cookies are set only with your consent.",
    accept: "Accept analytics",
    reject: "Necessary only",
    policyLink: "Privacy policy",
    saved: "Your choice is saved. You can change it at any time via the cookie settings link in the footer.",
  },

  whatsapp: { aria: "Write to ALBION on WhatsApp" },

  tbc: { hint: "details to be confirmed" },

  notFound: {
    label: "Page not found",
    title: "This footpath",
    titleEm: "does not lead to the quad",
    lead: "The page may have moved. Head back to the homepage, where the route begins.",
    cta1: "Back to the homepage",
    cta2: "Book a consultation",
  },
};
