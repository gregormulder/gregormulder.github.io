export type EvidenceStatus = "awaiting-confirmation" | "owner-confirmed" | "document-supported" | "independently-corroborated" | "private";
export interface Review {
    evidence: EvidenceStatus;
    approvedOn: string | null;
    reference?: {
        title: string;
        issuer: string;
        date: string;
    };
}
export interface StorySection extends Review {
    id: string;
    title: string;
    paragraphs: string[];
    placement?: PhotoPlacement;
    relatedProject?: {
        id: string;
        label: string;
    };
}
export type PhotoPlacement = "portrait" | "byd" | "sustainai" | "roundtable" | "bloomberg" | "education" | "leadership";
export interface Photo extends Review {
    placement: PhotoPlacement;
    entryId?: string;
    scope?: "project" | "about";
    articlePlacement?: "inline";
    caption: string;
    date: string | null;
    location: string | null;
    activity: string;
    alt: string;
    credit?: string;
    variants: {
        file: string;
        width: number;
        height: number;
    }[];
}
export interface ContactRecord extends Review {
    kind: "cv" | "linkedin" | "email";
    value: string;
}
export const identity = {
  "name": "Gregor Mulder",
  "introduction": {
    "evidence": "owner-confirmed",
    "approvedOn": "2026-12-01",
    "text": "I’m a finance student in London and an independent investor with an interest in how macroeconomic changes reach individual businesses."
  },
  "summary": {
    "evidence": "owner-confirmed",
    "approvedOn": "2026-12-01",
    "text": "I grew up in the Netherlands expecting to become a mechanical or robotics engineer. I’m studying finance in London now, still asking how things work, and increasingly interested in who pays for them and who earns the return."
  }
} as const;
export const story: StorySection[] = [
  {
    "evidence": "owner-confirmed",
    "approvedOn": "2026-12-01",
    "id": "first-questions",
    "title": "My father’s screen",
    "paragraphs": [
      "When I was about eight, I used to watch stock prices move on my father’s computer and ask him why they had changed. I didn’t understand much of his answer at the time. What stayed with me was the idea that something happening on the other side of the world could change the number on that screen.",
      "I began researching financial markets for myself in 2018. By 2021 I was investing my own money. A company could report higher earnings and its shares could still fall. I began to ask what investors had expected beforehand. Making that judgement with my own savings gave me a reason to go back and check my assumptions."
    ],
    "relatedProject": {
      "id": "independent-markets-research",
      "label": "How I developed my investment process"
    }
  },
  {
    "evidence": "owner-confirmed",
    "approvedOn": "2026-12-01",
    "id": "roundtable",
    "title": "A question about the order of things",
    "placement": "roundtable",
    "paragraphs": [
      "At fourteen I attended a Top1000Funds roundtable in the Netherlands. During a discussion about corporate carbon neutrality, someone raised the need to educate employees. I asked whether the organisation first needed a plan for what employees would actually change. The goal made sense to me. I wanted to understand how people could put it into practice."
    ],
    "relatedProject": {
      "id": "top1000funds-roundtable",
      "label": "Inside the roundtable discussion"
    }
  },
  {
    "evidence": "owner-confirmed",
    "approvedOn": "2026-12-01",
    "id": "moving-abroad",
    "title": "A home of my own at sixteen",
    "placement": "education",
    "paragraphs": [
      "I moved from the Netherlands to North Macedonia for my final two school years. I wanted to get to know the country my mother’s family comes from and to experience a different school and culture. I lived independently while completing the International Baccalaureate at NOVA International Schools. Alongside homework and exams, there were groceries, household expenses and a budget that was mine to manage.",
      "I took Higher Level Mathematics, Physics and Business Management. For my business assessment I tried to work out whether the savings UBS expected from absorbing Credit Suisse justified the cost of integration. In Zhuhai I took a question about automation to a BYD plant to hear how robotics was changing the work people did. Between them, the two projects let me test an idea in a spreadsheet and another against someone’s experience on the factory floor."
    ],
    "relatedProject": {
      "id": "byd-automation",
      "label": "What I asked at BYD in Zhuhai"
    }
  },
  {
    "evidence": "owner-confirmed",
    "approvedOn": "2026-12-01",
    "id": "finance",
    "title": "Why I chose finance",
    "placement": "sustainai",
    "paragraphs": [
      "I had long expected to study mechanical engineering or robotics. At the HKUST Polymath Bootcamp in Hong Kong in 2025, our SustainAI team explored how a school might put energy-use data in front of students. The engineering question interested me. I found myself spending more time on who would use the information, what they might change and whether the benefit would justify the cost.",
      "I found myself particularly drawn to the finance lectures and discussions. Researching investments was already how I chose to spend my free time. Recognising that made the decision about what to study feel less like a change of direction."
    ],
    "relatedProject": {
      "id": "sustainai-hkust",
      "label": "How our SustainAI concept took shape"
    }
  },
  {
    "evidence": "owner-confirmed",
    "approvedOn": "2026-12-01",
    "id": "investing",
    "title": "Why I keep coming back to markets",
    "paragraphs": [
      "I enjoy following an idea beyond the company that first attracts attention. A new data centre raises questions about the electricity network, the time needed to bring new power online and the fuel a utility might contract years in advance. I can use mathematics to examine the cash flows. To judge the investment I also need to think about policy, technology, people’s expectations and the price already being asked.",
      "When a holding falls, I have to decide whether something important has changed in the business. A weaker order book would affect my estimate of its value. A shift in how much risk other investors want to take might leave the underlying economics intact. I want to get better at telling those situations apart, especially when I already have money committed."
    ]
  },
  {
    "evidence": "owner-confirmed",
    "approvedOn": "2026-12-01",
    "id": "london",
    "title": "Where I am now",
    "paragraphs": [
      "I’m studying for a BSc (Hons) in Finance at Bayes Business School in London. Alongside my studies I follow global markets, take part in portfolio simulations and seek out conversations with people working in investment research and trading.",
      "Asset management, investment research and sales and trading are the areas I want to explore. This site gives me a place to leave a record of what I thought at the time and come back to it when the evidence changes."
    ]
  },
  {
    "evidence": "owner-confirmed",
    "approvedOn": "2026-12-01",
    "id": "outside-markets",
    "title": "Away from the screen",
    "paragraphs": [
      "Basketball is the sport I play these days. I also play chess (1800 rapid rating) and classical piano. I grew up playing field hockey. I’m also learning Mandarin and enjoy cooking.",
      "I also spent time tutoring street children in English and mathematics. I particularly enjoyed sitting down with the children, talking together and sharing what I knew."
    ]
  }
];
export const photographs: Photo[] = [
  {
    "evidence": "owner-confirmed",
    "approvedOn": "2026-12-04",
    "placement": "portrait",
    "scope": "about",
    "caption": "Gregor Mulder",
    "location": null,
    "date": null,
    "activity": "Personal profile",
    "alt": "Gregor Mulder in a dark suit and patterned tie.",
    "variants": [
      {
        "file": "gregor-mulder-64.webp",
        "width": 64,
        "height": 80
      },
      {
        "file": "gregor-mulder-128.webp",
        "width": 128,
        "height": 160
      },
      {
        "file": "gregor-mulder-192.webp",
        "width": 192,
        "height": 240
      },
      {
        "file": "gregor-mulder-384.webp",
        "width": 384,
        "height": 480
      },
      {
        "file": "gregor-mulder-696.webp",
        "width": 696,
        "height": 870
      }
    ]
  },
  {
    "evidence": "owner-confirmed",
    "approvedOn": "2026-12-02",
    "credit": "Gregor Mulder’s collection",
    "placement": "bloomberg",
    "scope": "project",
    "entryId": "bloomberg-trading-challenge",
    "caption": "My workstation during the Bloomberg Global Trading Challenge.",
    "date": null,
    "location": null,
    "activity": "Portfolio simulation",
    "alt": "Two monitors and a Bloomberg keyboard at the desk where I followed our simulated equity portfolio.",
    "variants": [
      {
        "file": "terminal-workstation-480.webp",
        "width": 480,
        "height": 278
      },
      {
        "file": "terminal-workstation-720.webp",
        "width": 720,
        "height": 418
      }
    ]
  },
  {
    "evidence": "owner-confirmed",
    "approvedOn": "2026-12-02",
    "credit": "Gregor Mulder’s collection",
    "placement": "byd",
    "scope": "project",
    "entryId": "byd-automation",
    "caption": "At a BYD vehicle display during my research visit in Zhuhai.",
    "date": "2025",
    "location": "Zhuhai, China",
    "activity": "BYD research visit",
    "alt": "Gregor shaking hands with a representative between two BYD vehicles on display.",
    "variants": [
      {
        "file": "byd-vehicle-display-480.webp",
        "width": 480,
        "height": 360
      },
      {
        "file": "byd-vehicle-display-960.webp",
        "width": 960,
        "height": 720
      },
      {
        "file": "byd-vehicle-display-1200.webp",
        "width": 1200,
        "height": 900
      }
    ]
  },
  {
    "evidence": "owner-confirmed",
    "approvedOn": "2026-12-02",
    "credit": "Gregor Mulder’s collection",
    "placement": "sustainai",
    "scope": "project",
    "entryId": "sustainai-hkust",
    "articlePlacement": "inline",
    "caption": "Presenting our SustainAI concept and environmental monitoring dashboard at HKUST Business School. The figures on screen are capstone demonstration data.",
    "date": "2025-07",
    "location": "Hong Kong",
    "activity": "HKUST Polymath Bootcamp capstone",
    "alt": "Gregor speaking beside a projected environmental-impact dashboard during the student presentation.",
    "variants": [
      {
        "file": "hkust-prototype-presentation-480.webp",
        "width": 480,
        "height": 302
      },
      {
        "file": "hkust-prototype-presentation-960.webp",
        "width": 960,
        "height": 604
      },
      {
        "file": "hkust-prototype-presentation-1200.webp",
        "width": 1200,
        "height": 755
      }
    ]
  },
  {
    "evidence": "owner-confirmed",
    "approvedOn": "2026-12-02",
    "credit": "Gregor Mulder’s collection",
    "placement": "sustainai",
    "entryId": "sustainai-hkust",
    "caption": "Presenting our capstone to the audience at HKUST.",
    "date": "2025-07",
    "location": "Hong Kong",
    "activity": "HKUST Polymath Bootcamp presentation",
    "alt": "Gregor pointing to the projection at the front of the room while participants follow the presentation.",
    "variants": [
      {
        "file": "hkust-presentation-room-480.webp",
        "width": 480,
        "height": 345
      },
      {
        "file": "hkust-presentation-room-720.webp",
        "width": 720,
        "height": 518
      }
    ]
  }
];
export const contacts: ContactRecord[] = [
  {
    "evidence": "owner-confirmed",
    "approvedOn": "2026-12-01",
    "kind": "linkedin",
    "value": "https://www.linkedin.com/in/gregor-alex-xander-mulder-aa1289365"
  }
];
