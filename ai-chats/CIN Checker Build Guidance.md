**You:**

# CIN checker

Thank you for applying to FileSure. This is your take-home project: one task, about 3 hours.

FileSure (filesure.in) holds the official records of every Indian company and LLP: master data, directors, financials, filings and the original MCA documents. A small team builds it with the best AI tools available.

**Use AI. We expect it.** Claude, ChatGPT, Cursor, Copilot, anything you like. We are not testing whether you can work without AI. We are testing how well you work with it: how you prompt it, how you check it, and what you make with it.

There is one task. It takes about 3 hours. Send everything from the [Send your work](https://careers.filesure.in/project/send) tab by **Saturday, 2 January at 11:59 pm India time**.

## The task: build a CIN checker

Every Indian company has a 21-character Corporate Identity Number (CIN), for example L17110MH1973PLC019786. Every LLP has an LLPIN, for example AAA-1234. Build a web page where someone pastes a list of CINs and LLPINs, one per line, and gets back what each one means:

- Valid or not (and if not, exactly what is wrong)
- Company or LLP
- Listed or unlisted
- State
- Year of incorporation
- Company type (public, private, one-person company, government company, …)

Research the CIN format yourself. Then put the page online on any free host (GitHub Pages, Vercel, Netlify, …).



**How we assess the project.** AI steering 35 points, system architecture 20, functionality 20, presentation 15 and design 10. We use automated checks and AI to assess submissions and rank qualified projects for interview slots. Design it as if it were going live on filesure.in tomorrow, for CAs, lawyers and business owners. We will judge:

- How clear and pleasant it is to use, the first time, with no instructions
- Layout, typography, spacing and colour
- How it looks and works on a phone as well as on a laptop
- What it shows when the input is empty, wrong, or very long

## What to send

1. **Live link to the page.** It must open for anyone, without signing in.
2. **Code repository.** A public GitHub link, with all your code pushed.
3. **Your full AI chats.** Every conversation you had with AI for this task, unedited. We read them to see how you prompt. For Claude.ai or ChatGPT, share links to the chats, **and also save each chat as a Markdown file (.md)** in a folder named **ai-chats** in your repository. Use a chat-export browser extension: it saves the whole chat as Markdown in one click. We need Markdown, not PDF or screenshots. Open the file and check it shows your own messages in full. Don’t ask the AI to write out the chat for you: that is a rewrite, not the chat. We can’t always open share links, and a chat we can’t read counts as not sent. For Claude Code, Cursor or another editor, export the chat history into that same folder.
4. **A video where you show us your project,** as you would in a live interview. About 5 minutes, 10 at most. How to make it is just below.

**Without the AI chats and the video, the project is not reviewed.**

## The video: show us your project, as you would in a live interview

Imagine we are sitting across from you and we say, “Show us what you built.” Share your screen, turn your camera on, and talk us through it. About 5 minutes is enough, 10 at most.



We’d like to hear the story of your project:

- **What you built.** Open the page and use it, the way a customer would.
- **How the parts connect.** Trace one example from input to result. What could go wrong and how would you check it? You can use AI throughout. You don’t need to write or explain individual lines of code.
- **The decisions you made.** What did you choose, and why? What did you decide against?
- **How you steered the AI.** What did you ask for, and where did you have to change its direction?
- **What the AI got wrong.** Show us a real example.
- **How you fixed it.** How did you notice, and what did you do?

**Talk to us, don’t read to us.** In an interview you wouldn’t read your answers from a page, so please don’t do it here, and don’t ask AI to write a script. A few points on paper are fine. So are pauses, small mistakes and simple English. You built this, so nobody can explain it better than you.

**If you read from a script, we can’t take your project forward, because we can’t tell what you understand.**

## The next round: live, with your AI tools

If we shortlist you, we meet for 30 minutes on a video call. You share your screen, and we ask you to change something in your own page, live, using whatever AI tools you like, while you talk us through it.

## What we look at

- **Does it work?** We’ll paste in tricky numbers.
- **Is it well designed?** Would a first-time visitor understand it and enjoy it?
- **How do you prompt?** Clear asks, good context, steering the AI when it goes wrong, not just accepting its first answer.
- **Do you understand what you built?** Can you explain it simply?

[ I have a take home assignment to build a CIN and LLPIN checker for Indian companies. Can you help me understand the requirements and what I should focus on first? ]

* * *

**ChatGPT:**

Absolutely. This is a good opportunity to demonstrate more than just frontend development. FileSure is testing whether you can **understand a business problem, research the underlying rules, design a reliable validation system, use AI effectively, and verify the result yourself.**

My recommendation is to approach this as a small production-ready product rather than a basic form that checks whether an input has 21 characters.

Let's break it down.

# 1\. What exactly are they asking you to build?

You need to build a web application called a **CIN &amp; LLPIN Checker**\.

A user should be able to paste multiple identification numbers into a text area, one per line.

For example\:

```text
L17110MH1973PLC019786
AAA-1234
U72900DL2020PTC123456
INVALID123
```

Your application should analyse every line independently and return structured information.

**Example of the expected experience**

Enter CINs or LLPINs

L17110MH1973PLC019786
AAA-1234
INVALID123

**Validation results** (2 valid · 1 invalid)

**L17110MH1973PLC019786** (Valid)

Company · Unlisted

- State: Maharashtra
- Incorporation year: 1973
- Company type: Public limited company

**AAA-1234** (Format valid)

LLP · Format validation only

- LLPIN structure recognised
- Incorporation year and state: Not encoded in LLPIN

**INVALID123** (Invalid)

- Incorrect length
- Does not match CIN or LLPIN format

Illustrative interface and results, not verified MCA records.

The important distinction: your application is primarily a **format and structural decoder**, not necessarily a live MCA database lookup.

For example, a structurally valid CIN does not automatically prove that the company currently exists or is active.

# 2\. Understand the data before writing code

This is the most important part of the assignment.

You have two different identification formats.

## A. CIN – Corporate Identity Number

A CIN contains 21 characters.

Example\:

`L17110MH1973PLC019786`

Its structure\:

| Position | Meaning | Example |
|--------|--------|--------|
| 1 | Listing status | L |
| 2–6 | Industry/activity code | 17110 |
| 7–8 | State code | MH |
| 9–12 | Incorporation year | 1973 |
| 13–15 | Company classification | PLC |
| 16–21 | Registration number | 019786 |

Your decoder needs to extract these components and translate them into understandable information.

Some important mappings\:

- `L` \= Listed
- `U` \= Unlisted
- `MH` \= Maharashtra
- `DL` \= Delhi
- `KA` \= Karnataka
- `PLC` \= Public limited company
- `PTC` \= Private limited company
- `OPC` \= One Person Company

You will need to research the complete mapping rather than hardcode only these examples.

## B. LLPIN – Limited Liability Partnership Identification Number

An LLPIN follows a different structure from a CIN.

Example\:

`AAA-1234`

You should implement separate validation logic for LLPINs rather than trying to process them using your CIN decoder.

Important: LLPINs do not encode all the information that CINs do. Don't invent a state, year or listing status for an LLP when those details cannot be extracted from its identifier.

# 3\. What features should your application have?

I would divide the project into five functional areas.

| Feature | Priority | What it should do |
|--------|--------|--------|
| Multi-line input | Essential | Accept multiple identifiers |
| CIN validation | Essential | Check structure and decode fields |
| LLPIN validation | Essential | Validate LLPIN separately |
| Detailed error messages | Essential | Explain exactly what is wrong |
| Results interface | Essential | Present decoded information clearly |
| Copy/export results | Useful | Copy or download results |
| Example inputs | Useful | Help users test the application |
| Large input handling | Important | Handle hundreds or thousands of entries |

**One feature I would prioritise\:** detailed error reporting.

Instead of simply saying `Invalid CIN`, explain\:

- Expected 21 characters, received 19.
- Unknown state code.
- Unsupported company classification.
- Invalid listing indicator.
- Invalid incorporation year.
- Incorrect registration-number format.

This is especially important because the target audience includes CAs, lawyers and business owners.

# 4\. Research and verify the actual rules

I checked the available government and MCA references. There are a few important points to incorporate into your implementation.

- The CIN structure is documented in an MCA data dictionary. 
- MCA provides an official urlFind LLPIN serviceturn366921search6\. This is useful for understanding how LLP identification works.
- An LLPIN should not be treated like a CIN with different formatting. Its identifier does not provide the same decoded information. 

**A particularly important distinction\:** the task asks for a format checker, not proof of registration. You should communicate that distinction in the interface.

I would implement two validation levels\:

1. **Structural validation\:** Does the identifier match the recognised format and contain valid components?
2. **Official record verification\:** Does this identifier actually correspond to a registered entity in MCA records?

For the three-hour assignment, prioritise structural validation. Do not claim official verification unless you actually integrate a reliable MCA data source.

Also, don't assume that every five-digit industry code is currently valid simply because it contains five digits. Research the applicable NIC classification and distinguish between a structurally valid code and a verified industry classification.

# 5\. Recommended technical architecture

For this assignment, I recommend\:

**Frontend — React + TypeScript**

Input · Validation trigger · Results · Export

**Input normalisation**

Trim spaces · Uppercase · Remove blank lines · Preserve original input

**CIN validator**

21-character parser

State and type mappings

Year and code validation

**LLPIN validator**

Separate format rules

LLP classification

Appropriate error messages

**Unified result formatter**

Valid / Invalid · Entity type · Decoded information · Errors

**Results dashboard**

Summary · Individual results · Copy · CSV export

### Suggested project structure

```text
cin-checker/
│
├── src/
│   ├── components/
│   │   ├── InputSection.tsx
│   │   ├── ResultsTable.tsx
│   │   ├── ResultCard.tsx
│   │   └── SummaryCards.tsx
│   │
│   ├── validators/
│   │   ├── cinValidator.ts
│   │   └── llpinValidator.ts
│   │
│   ├── data/
│   │   ├── stateCodes.ts
│   │   └── companyTypes.ts
│   │
│   ├── utils/
│   │   ├── normaliseInput.ts
│   │   └── exportResults.ts
│   │
│   ├── types/
│   │   └── index.ts
│   │
│   ├── App.tsx
│   └── main.tsx
│
├── tests/
│   ├── cinValidator.test.ts
│   └── llpinValidator.test.ts
│
├── ai-chats/
│
├── README.md
└── package.json
```

You don't need a backend initially. Both validators can run in the browser, making deployment easier and reducing unnecessary infrastructure.

### A good result data structure

Make both validators return a common structure.

```typescript
interface ValidationResult {
  input: string;
  normalizedInput: string;
  entityType: "COMPANY" | "LLP" | "UNKNOWN";
  isValid: boolean;
  validationLevel: "STRUCTURAL" | "OFFICIAL";
  details: {
    listingStatus?: string;
    state?: string;
    incorporationYear?: number;
    companyType?: string;
    industryCode?: string;
    registrationNumber?: string;
  };
  errors: string[];
}
```

This makes your frontend independent of the individual validation logic.

It also makes it easier to add official MCA verification later without rewriting the entire application.

# 6\. Design: Make it look like a real FileSure product

The assignment specifically mentions CAs, lawyers and business owners. This means your interface should feel like a professional business tool, not a college mini-project.

I would choose a clean, restrained visual direction.

**FileSure** (Corporate intelligence)

# CIN &amp; LLPIN Checker

Decode Indian corporate identification numbers in seconds.

**Enter identification numbers**

One CIN or LLPIN per line

L17110MH1973PLC019786
 U72900DL2020PTC123456
 AAA-1234

**Check identifiers →**

# 2

Valid

# 1

Invalid

# 3

Processed

Illustrative visual direction, not a finished product design.

My design recommendations\:

- Background: warm off-white or very light grey.
- Primary colour: deep forest green or dark navy.
- Text: charcoal.
- Typography: Inter or Geist.
- Cards: subtle borders, minimal shadows.
- Status indicators: green for valid, red for invalid, amber for warnings.
- Responsive: table on desktop, stacked result cards on mobile.

Avoid unnecessary animations, gradients, and decorative illustrations. The quality of the information hierarchy matters more here.

# 7\. What should you focus on first?

Don't start with the UI. Start with the validation rules.

Here is the order I would follow.

## Your 3-hour execution plan

1. **0–25 minutes: Research and specification**
   
   - Understand the CIN structure.
   - Research state and company-type codes.
   - Confirm LLPIN formatting.
   - Write down valid and invalid examples.
2. **25–75 minutes: Build the validation engine**
   
   - Implement CIN parsing.
   - Implement LLPIN parsing.
   - Add meaningful error messages.
   - Create a unified result structure.
3. **75–120 minutes: Build the interface**
   
   - Create the input section.
   - Display validation summaries.
   - Build detailed results.
   - Add copy and CSV export.
4. **120–150 minutes: Test and refine**
   
   - Test edge cases.
   - Fix incorrect classifications.
   - Test large inputs.
   - Check mobile responsiveness.
5. **150–180 minutes: Deployment and documentation**
   
   - Deploy on Vercel.
   - Push code to GitHub.
   - Write README.
   - Check the public URL.

This is a suggested allocation, not a reason to skip testing if development takes longer.

## 8\. Test cases that will distinguish a good project

Automated checks are explicitly mentioned in the assignment. You should anticipate that they will test more than ordinary examples.

Build a test matrix before you finish.

| Input condition | Expected behaviour |
|--------|--------|
| Valid 21-character CIN | Decode successfully |
| CIN with 20 characters | Invalid length |
| CIN with 22 characters | Invalid length |
| Lowercase CIN | Normalise to uppercase |
| Unknown state code | Explain invalid state |
| Alphabetic incorporation year | Explain invalid year |
| Unknown company type | Explain unsupported classification |
| Valid LLPIN | Recognise LLP |
| LLPIN without hyphen | Apply your documented normalisation policy |
| Empty input | Show helpful empty state |
| Duplicate identifiers | Process both or clearly indicate duplicates |
| Hundreds of entries | Remain responsive |
| Blank lines between identifiers | Ignore blank lines |
| CIN mixed with LLPIN | Classify independently |

One subtle issue: the common LLPIN representation is three letters, a hyphen and four digits, such as `AAA-1234`\. This is eight displayed characters, including the separator. Some sources describe it as seven alphanumeric characters excluding the hyphen. Document your normalisation policy and test both representations. 

Also, don't treat every syntactically valid identifier as an officially approved one.

## 9\. How to score well on AI steering

This is particularly important because AI steering carries 35 points.

They don't want to see that you asked AI to build an entire application and accepted whatever it generated.

They want evidence of your engineering judgement.

I recommend working in small stages\:

| Stage | What you ask AI to do | What you verify |
|--------|--------|--------|
| Research | Explain CIN and LLPIN specifications | Compare with MCA references |
| Architecture | Design a modular validator | Check separation of concerns |
| Implementation | Build CIN parser | Test extracted fields |
| Implementation | Build LLPIN parser | Test formatting and edge cases |
| Testing | Generate edge cases | Independently check expected results |
| Design | Improve results interface | Check usability and mobile layout |
| Review | Audit implementation | Fix incorrect assumptions |

**One particularly strong technique\:** deliberately challenge the AI.

For example, after it generates your CIN validator, ask\:

- Are all the company-type codes accurate?
- Are you confusing structural validation with actual MCA registration?
- Are all state codes correct?
- Can an invalid year pass validation?
- What happens if the user enters 10,000 lines?
- Are any of your assumptions unsupported by official sources?

This demonstrates that you're evaluating AI output rather than blindly trusting it.

# 10\. Submission requirements — don't overlook these

## Final submission checklist

**1\. Live application**

- [ ] Public URL
- [ ] No sign-in required
- [ ] Tested on mobile and desktop

---

**2\. GitHub repository**

- [ ] Public repository
- [ ] Complete source code
- [ ] README with setup instructions
- [ ] Research references and limitations

---

**3\. AI conversations**

- [ ] Export every AI conversation in full
- [ ] Preserve your actual prompts and responses
- [ ] Save Markdown files inside `ai-chats/`
- [ ] Include share links
- [ ] Open the exported files and verify completeness

---

**4\. Video demonstration**

- [ ] Screen sharing
- [ ] Camera enabled
- [ ] Approximately 5 minutes
- [ ] Demonstrate real inputs and outputs
- [ ] Explain architecture and decisions
- [ ] Show an actual AI mistake and how you corrected it

**Deadline\:** Saturday, 2 January 2027, at 11:59 PM IST.

The AI-chat requirement is especially important. Do not recreate conversations or ask AI to generate a transcript. Export the actual conversation history, including your own messages.

# My recommendation: Start with this first task

Before opening Cursor, Claude Code, Antigravity or your preferred coding tool, create a small research document called\:

`CIN-LLPIN-SPECIFICATION.md`

It should contain\:

1. CIN character positions and meanings.
2. Supported state and UT codes.
3. Company classification codes.
4. Valid incorporation-year rules.
5. LLPIN format and normalisation rules.
6. What can and cannot be determined from the identifier alone.
7. At least 15 positive and negative test cases.
8. Sources for every important mapping.

Useful starting references\:

- urlMCA CIN data dictionaryturn366921search44
- urlGovernment CIN format explanationturn366921search45
- urlOfficial MCA Find LLPINturn366921search6
- urlLLPIN format explanationturn189501search4

One thing I want you to remember throughout this assignment\:

**Correctness first, architecture second, presentation third.**

A beautiful interface with incorrect company classifications will not perform well in this assessment.

## Let's build it together, step by step

I suggest we work in this sequence\:

- Step 1: Research and finalise the CIN/LLPIN specification.
- Step 2: Design the validation architecture.
- Step 3: Implement and test both validators.
- Step 4: Build the professional interface.
- Step 5: Deploy, document and prepare your demonstration.

I would start with **Step 1: the actual CIN and LLPIN validation specification**\. We should get the rules right before allowing AI to generate the implementation.

That will also give you something valuable to discuss in your interview: you researched the domain before writing code.

* * *

**You:**

before we go furter i need you to know that i want to build the website based on the [https://www.filesure.in/](https://www.filesure.in/) theme using google ai studio

* * *

**ChatGPT:**

Understood. We'll build the CIN & LLPIN Checker using **FileSure's existing website as the design reference**, and use **Google AI Studio as your primary AI development tool**.

That changes how we should approach the project. I don't want us to create a generic SaaS dashboard with an unrelated colour palette or design language.

Our goal should be to make the checker feel like a natural feature of `filesure.in` — something FileSure could actually add to its platform.

## 1. What I noticed about FileSure's website

I reviewed the live [FileSure website](https://www.filesure.in/?utm_source=chatgpt.com).

Some design and product characteristics we should carry into the checker:

- **Search-first experience:** The homepage prominently features company and director search.
- **Professional presentation:** Information is organised around business intelligence and compliance rather than decorative elements.
- **Data-focused layouts:** Company information is presented in structured sections, tables and summaries.
- **Trust and accuracy:** Data sources and explanations are important parts of the product.
- **Practical navigation:** The website has clear categories for search, developers and free tools.

The checker should feel like another one of FileSure's free tools, not a separate brand.

## 2. Our design direction

**FileSure-inspired design** · (Direction)

![Complete Guide to MCA Company Search in India Using Filesure](https://images.openai.com/static-rsc-4/EqddM6j3xQGZDEJChMdMf0XAyIOH9_JjMCEjKy7OmVdWWioOFpB5IPpw8W59ZRpwedduTXLIx-JbvYNO4klKF49fOyAm37X-czwdlRzBC2Hsj9FWxmuYbVnPlE1LLBLULRmuu9t8h8tGkbhRkuoTOVllAmS17ZCC15LTHRE6cO4?purpose=inline)

**Design principles**

- Clean, information-dense but uncluttered.
- Strong typography and clear hierarchy.
- Subtle borders and restrained colour.
- Professional data tables.
- Clear validation statuses.
- Responsive layouts.

We should study the actual logo, typography, colours and spacing before finalising the visual system. I don't want to invent brand colours and call them FileSure's official palette.

## 3. Development approach

![File:Google AI Studio icon (May 2026).svg - Wikimedia Commons](https://images.openai.com/static-rsc-4/kkr5YbbLnmakUiwKGDCQICDd1BYfRfRaKFPvthwH-tsItT7EGjTKHLE9acLAi8_zKYMR29x-MoRMSHlIJR2alDCm_65Tr8gWl6h8ScD_U1DSMPWBdxpatPA9IgBg3j5pCObvEwCq4sdodAzanu_aE9lMXOU8fOAFTkurdJecC6M?purpose=inline) · **Google AI Studio – Build mode**

Our primary development environment

[Open Google AI Studio documentation](https://ai.google.dev/gemini-api/docs/aistudio-build-mode?authuser=467&utm_source=chatgpt.com)

We'll use:

- React + TypeScript
- Tailwind CSS
- Lucide icons
- Modular CIN and LLPIN validation logic
- Browser-side processing
- GitHub for source control
- A public deployment for submission

Google AI Studio Build mode supports React applications, multi-file editing, GitHub integration and deployment options. 

[Google AI](https://ai.google.dev/gemini-api/docs/aistudio-build-mode?authuser=467&utm_source=chatgpt.com) · [blog.google](https://blog.google/innovation-and-ai/technology/developers-tools/full-stack-vibe-coding-google-ai-studio/?utm_source=chatgpt.com)

## 4. Before we start building

I want to establish one design decision first.

**Which layout should we use?**

- [ ] 

**A. Dedicated FileSure tool page**

FileSure-style header, a focused CIN checker, and detailed results. My recommendation.

- [ ] 

**B. Full dashboard experience**

Sidebar, analytics cards, input workspace and detailed data tables.

- [ ] 

**C. Hybrid**

A clean tool landing page with a sophisticated results dashboard after submission.

---

**How closely should we follow FileSure's branding?**

- [ ] Closely match the existing FileSure website.

- [ ] Use FileSure as inspiration, with some improvements.

Confirm design direction

Once we settle this, I'll prepare the first detailed Google AI Studio prompt. We'll build incrementally, inspect what Gemini generates, and correct its mistakes rather than asking it to build everything blindly.

* * *

**You:**

can you extract the theme and font style from the website so that i can design it on google ai studio

* * *

**ChatGPT:**

Yes. I inspected the live [FileSure homepage](https://www.filesure.in/?utm_source=chatgpt.com) and its publicly indexed page content.

There is one distinction I want to make: I can identify its product design direction and layout, but the page inspection available to me does not expose the browser's computed CSS values or loaded font files. So I won't pretend that estimated hex codes or a guessed font are the exact official brand values.

Here's how we can extract the actual design system.

## 1. FileSure's design characteristics

Based on the live website, these are the characteristics we should reproduce:

**FileSure — design analysis**

![Complete Guide to MCA Company Search in India Using Filesure](https://images.openai.com/static-rsc-4/EqddM6j3xQGZDEJChMdMf0XAyIOH9_JjMCEjKy7OmVdWWioOFpB5IPpw8W59ZRpwedduTXLIx-JbvYNO4klKF49fOyAm37X-czwdlRzBC2Hsj9FWxmuYbVnPlE1LLBLULRmuu9t8h8tGkbhRkuoTOVllAmS17ZCC15LTHRE6cO4?purpose=inline)

---

**Overall design personality**

Professional · Corporate · Data-driven · Minimal · Trustworthy

**Layout**

- Clean navigation with clearly grouped links.
- Prominent search area.
- Large, confident headline typography.
- Structured company information.
- Compact data tables and information sections.
- Clear separation between content groups.

**Typography direction**

- Strong, prominent heading hierarchy.
- Highly readable body text.
- Compact labels for data-heavy sections.
- Consistent weights and restrained font sizes.

**Interface direction**

- Functional buttons rather than decorative CTAs.
- Subtle borders and separators.
- Clear visual distinction between primary and secondary actions.
- Data presented with strong alignment.

## 2. Extract the exact colours and fonts

I recommend using this tool:

![Вакансии для дизайнеров коммуникаций на удаленку](https://images.openai.com/static-rsc-4/k8Bv4I5vQeh8rXimz359defoKCGdvB6XFkwA6of1n6ON3qtD5KOzwBAy_y8YpIOfsYFW1we9Re-x5jD8yCnMlpZUcnPBPpF5uo2rB312cuYlZwv2kZnAGCiAtAtcqJzrn_u-Hh2oalLrhjADmkn0-lnHpmLWd73opRiMMDIGx6A?purpose=inline) · **

> Interactive content unavailable: Entity

**

Extracts actual CSS colours, font families, spacing, border radii and shadows.

[Open Design System Extractor](https://lunchboxhands.com/tools/design-system-extractor/?utm_source=chatgpt.com)

Follow these steps:

1. Open the extractor.
2. Enter `https://www.filesure.in/`.
3. Click Extract.
4. Look for the colour palette and font-family sections.
5. Export or copy the generated CSS variables.

You can also use [SuperMD Style Extractor](https://www.supermd.dev/style-md?utm_source=chatgpt.com) to generate a `style.md` file.

**What I want to capture:**

| Design property | Information needed |
| --- | --- |
| Primary colour | Exact HEX |
| Secondary colour | Exact HEX |
| Page background | Exact HEX |
| Card background | Exact HEX |
| Main text | Exact HEX |
| Muted text | Exact HEX |
| Border | Exact HEX |
| Heading font | Actual font family |
| Body font | Actual font family |
| Heading weights | 400–800, as used |
| Border radius | Actual CSS values |
| Shadows | Actual CSS values |

## 3. Prompt for Google AI Studio

Once we have the extracted values, give Google AI Studio this prompt. It establishes the design direction without allowing Gemini to invent a different brand.

# Project: FileSure CIN & LLPIN Checker

Build a professional, responsive CIN and LLPIN validation tool that looks and feels like a native feature of https://www.filesure.in/.

## 1. Brand reference

Use the existing FileSure website as the primary visual reference.

Do not create a generic SaaS dashboard or introduce an unrelated visual identity.

Use the following extracted design tokens:

- Primary colour: [INSERT EXTRACTED HEX]
- Secondary colour: [INSERT EXTRACTED HEX]
- Page background: [INSERT EXTRACTED HEX]
- Surface/card background: [INSERT EXTRACTED HEX]
- Primary text: [INSERT EXTRACTED HEX]
- Secondary text: [INSERT EXTRACTED HEX]
- Border colour: [INSERT EXTRACTED HEX]
- Heading font: [INSERT ACTUAL FONT]
- Body font: [INSERT ACTUAL FONT]

Use the actual font weights, typography scale, spacing, border radius and shadows identified from the reference website.

## 2. Design requirements

- Reproduce FileSure's navigation and overall visual language.
- Maintain its professional corporate identity.
- Use clean typography and carefully structured information.
- Keep whitespace balanced.
- Use subtle borders and restrained shadows.
- Avoid unnecessary gradients, glassmorphism and decorative animations.
- Make the application feel like an existing FileSure free tool.

## 3. Application interface

Create a dedicated CIN & LLPIN Checker page.

Include:
- FileSure-inspired header and navigation.
- Clear page title and description.
- Multi-line CIN/LLPIN input area.
- Check identifiers button.
- Example inputs.
- Validation summary.
- Detailed results table.
- Individual validation error explanations.
- Copy and CSV export functionality.

## 4. Results design

Display:
- Original identifier.
- Normalised identifier.
- Entity type.
- Validation status.
- Listing status, where applicable.
- State, where encoded.
- Incorporation year, where encoded.
- Company classification, where encoded.
- Specific validation errors.

Do not display unavailable information as if it were known.

## 5. Responsive behaviour

Desktop:
- Use a structured results table.
- Keep the input area prominent.
- Maintain readable information density.

Mobile:
- Use stacked result cards.
- Prevent horizontal overflow.
- Keep actions accessible.
- Maintain comfortable typography and spacing.

## 6. Development rules

Use React, TypeScript and Tailwind CSS.

Keep CIN and LLPIN validation logic in separate modules.

Do not mix visual components with validation rules.

Do not invent official FileSure brand colours or fonts. Follow the supplied design tokens.

Before implementation, analyse the reference website's visual hierarchy and explain the proposed component structure.

Build incrementally and preserve the established design system throughout development.

## 4. What I need from you next

Open the extractor and send me either the exported `style.md` file or a screenshot of its results.

I can then help you establish the exact:

- Brand colour palette.
- Font family and typography hierarchy.
- Button and input styling.
- Border and shadow system.
- Tailwind CSS theme configuration.

**My goal is to get Google AI Studio as close as possible to the real FileSure website, rather than merely creating something that looks like a generic corporate application.**

* * *

**You:**

rewrite the prompt by specifying the color, theme, font style and other related info

* * *

**ChatGPT:**

I'll rewrite it as a complete design-and-development prompt for Google AI Studio, with specific colour values, typography, spacing, components and layout rules.

One clarification: the live website's rendered CSS and font files aren't exposed in the page inspection, so the HEX values and font choices below are a **proposed FileSure-inspired implementation palette**, not verified official brand tokens. The prompt tells Gemini to prioritise the actual website if it can inspect it directly.

**Design direction:** clean corporate intelligence platform, white and cool-grey surfaces, deep navy typography, restrained blue accents, compact data layouts and professional typography.

# Google AI Studio master prompt

# FILESURE — CIN & LLPIN CHECKER
## Complete UI/UX Design and Development Brief

Build a polished, responsive CIN & LLPIN Checker that looks and feels like an integrated feature of the existing FileSure platform.

Reference website: https://www.filesure.in/

The application is intended for Chartered Accountants, lawyers, company secretaries, business owners and professionals who regularly work with Indian company information.

This is not a generic SaaS dashboard. It must follow FileSure's corporate identity, visual language and information architecture.

---

# 1. BRAND IDENTITY AND VISUAL DIRECTION

## Overall theme

Create a professional corporate intelligence interface.

The design should communicate:
- Trust and reliability.
- Accuracy and transparency.
- Professionalism.
- Simplicity.
- Efficient access to business information.

Use a minimal, clean, data-oriented visual approach.

Avoid:
- Excessive gradients.
- Glassmorphism.
- Neon colours.
- Excessive rounded cards.
- Oversized decorative illustrations.
- Unnecessary animations.
- Generic AI-dashboard aesthetics.

The website should feel like a real business intelligence product.

## Colour palette

Use the following proposed FileSure-inspired palette as the initial design system.

### Primary colours
- Primary Navy: #172B4D
- Deep Navy: #10233F
- Primary Blue: #2563EB
- Secondary Blue: #3B82F6

### Background colours
- Main Background: #F8FAFC
- Secondary Background: #F1F5F9
- Card Background: #FFFFFF
- Input Background: #FFFFFF

### Typography colours
- Primary Text: #172033
- Secondary Text: #64748B
- Muted Text: #94A3B8
- Inverse Text: #FFFFFF

### Border colours
- Default Border: #E2E8F0
- Strong Border: #CBD5E1
- Input Border: #D1D9E6

### Status colours
- Success Green: #15803D
- Success Background: #F0FDF4
- Error Red: #DC2626
- Error Background: #FEF2F2
- Warning Amber: #D97706
- Warning Background: #FFFBEB
- Information Blue: #2563EB
- Information Background: #EFF6FF

Use status colours only for meaningful validation feedback.

Do not distribute accent colours randomly throughout the interface.

IMPORTANT: These colours are initial design tokens, not verified official FileSure CSS values. If the original website is accessible, inspect its actual branding and prioritise matching it.

---

# 2. TYPOGRAPHY SYSTEM

Use Inter as the primary font family.

Load it using Google Fonts:

https://fonts.google.com/specimen/Inter

Fallback:
- Arial
- Helvetica
- sans-serif

Typography specifications:

### Main page heading
- Font: Inter
- Weight: 700
- Desktop size: 32–36px
- Mobile size: 26–30px
- Line height: 1.2

### Section headings
- Weight: 600
- Size: 18–22px
- Line height: 1.4

### Body text
- Weight: 400
- Size: 14–16px
- Line height: 1.6

### Labels and metadata
- Weight: 500
- Size: 12–13px
- Letter spacing: 0.01em

### Buttons
- Weight: 600
- Size: 14px

### CIN and LLPIN identifiers
- Use a monospace font such as JetBrains Mono.
- Maintain consistent character spacing.
- Make identifiers easy to scan and copy.

Avoid using too many different font sizes or font weights.

---

# 3. LAYOUT AND SPACING SYSTEM

Use a consistent 4px-based spacing system.

Suggested spacing:
- 4px: Compact spacing.
- 8px: Small spacing.
- 12px: Component spacing.
- 16px: Standard spacing.
- 24px: Section spacing.
- 32px: Large spacing.
- 48px: Major section spacing.
- 64px: Page-level spacing.

Page layout:
- Maximum content width: 1200px.
- Centre the main content.
- Use a responsive container.
- Desktop horizontal padding: 32px.
- Tablet horizontal padding: 24px.
- Mobile horizontal padding: 16px.

Border radius:
- Inputs: 6–8px.
- Buttons: 6–8px.
- Cards: 8–10px.
- Larger panels: 10–12px.

Use subtle shadows only when needed.

Prefer borders over heavy shadows.

---

# 4. HEADER AND NAVIGATION

Create a professional FileSure-inspired navigation bar.

Left:
- FileSure logo.
- Use the original logo if it can be obtained from the reference website.
- Do not recreate or replace the logo with a text-only approximation.

Navigation:
- Search
- Free Tools
- Developers
- Pricing

Right:
- Get Started or relevant primary navigation action.

For the CIN checker:
- Provide a clear tool identity.
- Include a breadcrumb such as Home / Free Tools / CIN & LLPIN Checker.
- Keep navigation compact and professional.
- Make it responsive on mobile.

Do not introduce unrelated navigation items.

---

# 5. MAIN PAGE DESIGN

Page title:

CIN & LLPIN Checker

Subtitle:

Decode and validate Indian Corporate Identity Numbers and LLP Identification Numbers instantly.

Provide a brief supporting description:

Enter one or multiple CINs or LLPINs to understand their structure, identify company information encoded in the number and detect formatting errors.

## Input workspace

Create a prominent input section.

Heading:
Enter CINs or LLPINs

Supporting text:
Paste multiple identifiers, one per line.

Input area:
- Large multiline textarea.
- White background.
- Subtle grey border.
- Monospace font for identifiers.
- Comfortable padding.
- Placeholder examples.
- Visible character and line handling.
- Responsive height.

Placeholder:

L17110MH1973PLC019786
U72900DL2020PTC123456
AAA-1234

Below the textarea:

- Example inputs.
- Clear input.
- Number of entries detected.

Primary button:

Check Identifiers

The primary button should use the main brand accent colour.

Add a small privacy note:

Your identifiers are processed locally in your browser. No registration required.

Only display this statement if processing actually remains entirely client-side.

---

# 6. RESULTS INTERFACE

After validation, display a structured results workspace.

At the top, show summary statistics:

- Total Processed
- Valid Identifiers
- Invalid Identifiers
- Companies
- LLPs

Use compact cards with subtle borders.

Below the summary, show the detailed results.

Desktop:
Use a professional data table.

Mobile:
Convert each result into a responsive card.

Each result should display:

1. Original identifier.
2. Normalised identifier.
3. Entity type.
4. Validation status.
5. Listing status, if encoded.
6. State, if encoded.
7. Incorporation year, if encoded.
8. Company type, if encoded.
9. Industry/activity code, where available.
10. Registration number, where available.
11. Validation errors or warnings.

Use green for valid, red for invalid and amber for warnings.

Do not use colour as the only way of communicating status. Include readable status labels.

Add row-level actions:
- Copy identifier.
- View details.

Add global actions:
- Copy all results.
- Export CSV.
- Clear results.

---

# 7. DETAILED RESULT VIEW

When a user opens an individual result, display its decoded structure.

For CINs, present the identification number as individual segments.

Example:

L | 17110 | MH | 1973 | PLC | 019786

Explain each segment:

- Listing indicator.
- Industry/activity code.
- State code.
- Incorporation year.
- Company classification.
- Registration number.

Make the relationship between the original identifier and decoded information visually clear.

For LLPINs, show the actual format and validation explanation.

IMPORTANT:

Do not infer state, incorporation year, listing status or company classification from an LLPIN when that information is not encoded in it.

---

# 8. VALIDATION EXPERIENCE

Create meaningful validation feedback.

Examples:

- Incorrect identifier length.
- Invalid listing indicator.
- Unknown state code.
- Invalid incorporation year.
- Unsupported company classification.
- Invalid registration-number format.
- Invalid LLPIN structure.
- Empty input.
- Duplicate entries.

Each error should explain what happened and, where possible, how to correct it.

Distinguish:
- Structural validity.
- Recognised code mappings.
- Official MCA registration verification.

A structurally valid identifier must not automatically be described as an officially registered or active company.

---

# 9. EMPTY, LOADING AND ERROR STATES

Design all important states.

Empty state:
- Simple explanation.
- Example identifiers.
- Clear call to action.

Loading state:
- Subtle progress indicator.
- Disable repeated submissions.
- Keep the interface responsive.

Invalid input:
- Clearly explain the problem.
- Highlight the relevant identifier.

Large input:
- Handle hundreds or thousands of entries efficiently.
- Avoid rendering unnecessary nested components.
- Consider chunked processing if required.

No results:
- Display a helpful message rather than an empty table.

---

# 10. RESPONSIVE DESIGN

Desktop:
- Maximum width of 1200px.
- Full results table.
- Balanced horizontal layout.
- Consistent alignment.

Tablet:
- Flexible content width.
- Reduced spacing.
- Readable tables or compact cards.

Mobile:
- Single-column layout.
- Full-width primary action.
- Stacked result cards.
- No horizontal page overflow.
- Readable identifier strings with controlled wrapping.
- Touch-friendly buttons.

Test at:
- 1440px desktop.
- 1024px tablet.
- 768px tablet.
- 375px mobile.
- 320px small mobile.

---

# 11. MICRO-INTERACTIONS

Use subtle and purposeful interactions:

- Button hover states.
- Input focus border.
- Smooth result appearance.
- Copy confirmation.
- Expandable result details.
- Subtle status transitions.

Use restrained animation.

Do not sacrifice performance or accessibility for animation.

---

# 12. TECHNICAL ARCHITECTURE

Use:

- React.
- TypeScript.
- Tailwind CSS.
- Lucide React icons.
- Modular validation functions.

Separate the application into:

- UI components.
- CIN validator.
- LLPIN validator.
- Normalisation utilities.
- Mapping data.
- Result formatting.
- Export utilities.

Do not put validation logic inside React components.

Use strict TypeScript types.

Avoid unnecessary dependencies and backend services.

The validation engine should be testable independently of the interface.

---

# 13. QUALITY REQUIREMENTS

Before considering the design complete:

- Verify that the page visually follows FileSure's website.
- Check typography consistency.
- Check colour consistency.
- Check alignment and spacing.
- Test desktop and mobile.
- Check empty and invalid states.
- Ensure all buttons work.
- Ensure the results are readable.
- Ensure no horizontal overflow exists.
- Avoid placeholder functionality presented as working features.

Do not fabricate company information or official verification.

---

# 14. IMPLEMENTATION INSTRUCTIONS

Work in stages.

Stage 1:
Analyse the FileSure reference website and establish the design system.

Stage 2:
Build the page layout, header, typography and input workspace.

Stage 3:
Implement the CIN and LLPIN validation modules separately.

Stage 4:
Build the results interface and error states.

Stage 5:
Add export, copy and responsive interactions.

Stage 6:
Test the application and refine the visual quality.

Before generating code, explain the proposed component architecture and design decisions.

Do not generate the entire application in one uncontrolled step.

Preserve the established design system throughout development.

## FINAL DESIGN OBJECTIVE

The finished application should look like an official FileSure free tool that could be integrated into https://www.filesure.in/ tomorrow.

It should be visually consistent, professional, information-rich without being cluttered, accessible and easy to use for first-time visitors.

Prioritise accuracy, usability and visual consistency over unnecessary visual effects.

## My recommendation before you generate

In Google AI Studio, enable access to the reference website if browsing is available, and provide the URL alongside the prompt.

Also, if you can, obtain the original FileSure logo and use it as a visual reference. This will help Gemini reproduce the brand more faithfully.

**Important:** Don't let Google AI Studio spend the entire generation on the visual interface. Once the first UI is generated, we should separately review the CIN and LLPIN validation engine. That is where technical correctness will matter most in your assessment.

* * *

**You:**

also provide me a link to download csv file for cin numbers and make sure it is free and does not require any signups

* * *

**ChatGPT:**

Yes. I found a free, no-signup source for Indian company CIN data, including an official Government of India dataset.

## 1. Recommended CSV download sources

**1. Government of India – Company Master Data** · (Recommended)

**Open Government Data Platform**

Ministry of Corporate Affairs · data.gov.in

Includes:

- CIN
- Company name
- Company status
- Company class and category
- Incorporation date
- Registered state
- Authorised and paid-up capital

Free public dataset · no account required to access the catalogue

[Open Company Master Data and download CSV/ZIP](https://data.gov.in/catalog/company-master-data?utm_source=chatgpt.com)

Check the resource's download options and data coverage before using it. The catalogue was updated on 13 October 2026.

**2. MCA Corporate Data Management Portal**

**Official MCA data portal**

Company and LLP master data

- Company Master Details
- LLP Master Details
- State and classification filters
- Export options

(CAPTCHA may be required)

[Open MCA Corporate Data Management Portal](https://mcacdm.nic.in/company-master-details?utm_source=chatgpt.com)

## 2. Alternative: Ready-made downloadable CSV datasets

If you want a dataset that's easier to work with, these are worth considering:

- [Dataful – Indian companies registered 2023–2026](https://dataful.in/datasets/21527/?utm_source=chatgpt.com) — approximately 687,366 records, with CIN, company name, state, incorporation date, listing status and other fields.
- [Dataful – Indian companies registered 2013–2018](https://dataful.in/datasets/21566/?utm_source=chatgpt.com) — historical company records.
- [Government ROC-wise Company Master Data](https://data.gov.in/resource/registrars-companies-roc-wise-company-master-data?utm_source=chatgpt.com) — government-published records, with data noted as covering up to 3 November 2023.

These are downloadable dataset catalogues, but I cannot guarantee that every third-party download is available without an account.

## 3. What I recommend for your assignment

Use the official Government of India dataset first.

You can download it from:

**[Download official Company Master Data (ZIP/CSV catalogue)](https://www.data.gov.in/catalog/company-master-data?utm_source=chatgpt.com)**

On the page, select **Zip Download**.

This gives you a useful dataset for testing your checker against actual company records, rather than relying entirely on invented CIN examples.

## 4. Add this to your Google AI Studio prompt

Append this section to the master prompt I prepared earlier:

# 15. SAMPLE CIN DATASET DOWNLOAD

Add a dedicated section called "Download Sample CIN Dataset".

The purpose is to help users obtain sample Indian company CIN records for testing and research.

Provide a clearly visible download link:

**Official Government of India – Company Master Data**

Source:
https://www.data.gov.in/catalog/company-master-data

The source is maintained by the Ministry of Corporate Affairs and provides downloadable company master data.

Requirements:

1. The download link must be accessible without requiring users to create an account.
2. Do not introduce paid subscriptions or third-party signup requirements.
3. Clearly identify the source as the Government of India's Open Data Platform.
4. Explain that the dataset contains company CINs and associated master-data fields.
5. Mention that the dataset may not represent real-time MCA records.
6. Do not claim that every CIN in the dataset is currently active.
7. Do not automatically download a large dataset when the page loads.
8. Open the official dataset page in a new browser tab.

Display a small information section:

"Need sample CINs to test the checker? Download publicly available company master data from the Government of India's Open Data Platform."

Button label:
"Download Sample CIN Dataset"

Also provide a small note:

"Dataset coverage and update frequency depend on the official published resource. Use the source's latest available version."

Do not fabricate a direct CSV download URL. Link to the official catalogue if a direct file URL cannot be verified.

**One important distinction for your project:** the downloaded company dataset can help you verify whether a CIN exists in the dataset, while your structural validator can still decode CINs independently. Keep those two results separate. This is a worthwhile architectural decision to demonstrate in your FileSure interview.

* * *

**You:**

please generate a dataset which contains a list of cin numbers from different states and also make sure it contains some invalid too in order for the system to detect the error and the keep the size of the records to 5000

* * *

**ChatGPT:**

(Dataset created)

Your **5,000-record CIN test dataset** is ready.

**5,000 records**

**3,500**

Valid-format CINs

**1,500**

Invalid-format CINs

**37**

State/UT codes represented

**8**

Invalidity categories

---

**Included validation errors**

- Incorrect CIN length
- Invalid listing prefix
- Invalid industry code
- Invalid state code
- Invalid incorporation year
- Invalid company type
- Non-numeric registration number
- Invalid characters
  Download CSV dataset
  File: `cin_test_dataset_5000.csv`

**Important:** These are synthetic test records, not verified real company CINs. The `expected_status` and `expected_error` columns provide expected outcomes for testing your validator. A `VALID_FORMAT` record means it follows the generated format rules; it does not mean the company exists or is registered with the MCA.

Use this dataset to test bulk validation, error detection, state-code handling, and result summaries in your FileSure checker.

* * *

**You:**

the dataset already contains valid and invalid so please remove it i will send an exported csv to you so you can verify whether the system predicted right or wrong

* * *

**ChatGPT:**

Understood. I've removed the answer labels and metadata so your CIN checker won't know which records are valid or invalid beforehand.

(Blind test dataset ready)

**Updated CSV:**

- 5,000 CIN records
- Contains both valid-format and invalid-format examples
- Only one column: `cin`
- No expected status or error labels

Download the blind CIN dataset (CSV)

Once your system processes it, send me the exported results CSV. I'll compare its predictions against the original answer key and calculate:

- Correct and incorrect predictions
- Accuracy and error-detection rate
- False positives and false negatives
- A breakdown of which validation rules your system gets wrong.

* * *

**You:**

cin_test_dataset_5000_blind-results-2026-12-31.csv

is it correct what all mistakes it made please clarify about it in brief so that i can know what exactly to fix

* * *

**ChatGPT:**

I compared your exported results against the original 5,000-record test dataset.

**Your checker is working reasonably well, but it has two clear issues to fix.** There is also a problem in the test dataset itself, so don't treat every mismatch as an application bug.

## 1. Overall results

**94.28%**

Overall accuracy

**286**

Incorrect predictions

**4,714**

Correct predictions

**5,000**

Records tested

| Prediction result | Records |
| --- | --- |
| Correctly identified valid CINs | 3,394 |
| Correctly identified invalid CINs | 1,320 |
| Incorrectly accepted invalid CINs | 180 |
| Incorrectly rejected valid CINs | 106 |

## 2. What exactly needs fixing?

### Issue 1: Year validation is missing or incorrect

(180 false accepts)

The dataset contains CINs with the year `1899`, which should fail a sensible incorporation-year check. Your system accepted 180 of these as valid.

**Fix:** Add a year validation rule:

- Extract characters 9–12.
- Ensure the value is a four-digit year.
- Reject implausible historical years such as `1899`.
- Reject future years beyond the current year.

### Issue 2: Uttarakhand (`UK`) is being rejected

(106 false rejections)

Your system reports:

`Unknown state code "UK".`

But `UK` is a valid CIN state code for Uttarakhand. It appears in an MCA-published state-code table. 

[Ministry of Corporate Affairs](https://www.mca.gov.in/bin/dms/getdocument?mds=ufb472J7Xw4%252BNuStNOdCTQ%253D%253D&type=open&utm_source=chatgpt.com#page=21) · [Ministry of Corporate Affairs](https://www.mca.gov.in/bin/dms/getdocument?mds=txTYdsRdDC%252BtNEfohyF1SQ%253D%253D&type=open&utm_source=chatgpt.com#page=23)

**Fix:** Add this mapping:

```ts
UK: "Uttarakhand"
```

Do not confuse `UK` with `UT` or other state-code systems.

## 3. What is already working?

Your checker correctly detected all the other deliberately introduced error categories in this test:

- Incorrect length
- Invalid listing prefix
- Invalid industry code format
- Invalid state code (`ZZ`)
- Invalid company type
- Non-numeric registration number
- Invalid characters

One additional observation: your export has 215 `Warning` validation statuses, while the final `Status` column marks those records as valid. That distinction is okay if warnings are genuinely non-blocking and clearly explained to users.

## 4. Give this correction prompt to Google AI Studio

Review and fix the CIN validation logic based on the latest 5,000-record test.

1. **Fix incorporation-year validation**
   - Extract the four-digit year from CIN positions 9–12.
   - Reject implausible years, including 1899.
   - Reject years later than the current year.
   - Display a specific error message explaining the invalid year.

2. **Fix the Uttarakhand state mapping**
   - Add `UK: "Uttarakhand"` to the CIN state-code mapping.
   - Do not reject valid CINs containing UK.
   - Ensure state-code validation uses CIN-specific state codes, not unrelated state-code standards.

3. **Preserve existing working validation**
   - Do not break length, listing-prefix, industry-code, company-type, registration-number, or character validation.
   - Keep warnings separate from errors.
   - A warning alone should not make a structurally valid CIN invalid.

4. **Add regression tests**
   - Test valid CINs containing UK.
   - Test CINs containing year 1899.
   - Test a future incorporation year.
   - Test valid years and all existing invalid categories.

After implementing the fixes, rerun the complete 5,000-record dataset and export the results again. Do not claim the issue is fixed until the tests confirm it.

**My recommendation:** Fix these two issues first, then send me the new exported CSV. I'll compare it against the same original test dataset to see whether accuracy improves. The current 94.28% is a useful baseline, but this is only a synthetic structural-validation test, not proof of official MCA verification.

* * *

**You:**

please write the prompt in para specifying what to fix and update inorder for the system to work perfectly

* * *

**ChatGPT:**

Review the current CIN validation system and improve its accuracy based on the results of the 5,000-record test. First, fix the incorporation-year validation logic: the system must correctly extract the four-digit incorporation year from the CIN, reject implausible years such as 1899, and reject future years beyond the current calendar year, while accepting valid historical incorporation years. Second, update the CIN state-code mapping to include `UK` as a valid code for Uttarakhand, ensuring that valid CINs containing this code are not incorrectly rejected. Review the complete state-code mapping to ensure it follows CIN-specific conventions and does not confuse them with other state-code standards. Preserve all the validation rules that are already working correctly, including CIN length, listing status prefix, industry code, company type, numeric registration number and invalid-character detection. Also improve the distinction between errors and warnings: warnings should not automatically make a structurally valid CIN invalid, and every warning should clearly explain what needs attention. Make sure the system provides specific, understandable error messages instead of generic invalid-CIN messages. Add regression tests for valid Uttarakhand CINs, invalid historical years, future years, valid incorporation years and every previously tested error category. Finally, rerun the complete 5,000-record dataset, compare the new predictions with the previous results, and verify that false positives and false negatives have been reduced. Do not modify the original dataset or hardcode expected test outcomes into the validator. Keep the validation logic modular, maintainable and consistent throughout the application. Clearly distinguish structural CIN validation from official MCA company-record verification, and never claim that a CIN is officially registered or active unless it has been checked against an authoritative source. Only report the fixes as successful after the regression tests and full dataset evaluation confirm them.