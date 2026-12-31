# The 14th company: design

Status: waiting for approval. Nothing is built.

## Why
The AI page tells a founder about MBS but gives them nothing to do except press "Talk to us". This section lets them picture their company in the MBS line-up, then send it.

**Success:** a founder types two things and arrives at the contact form with the hard part already written.
**It fails if** it reads as a promise to invest, feels like a long form, or suggests one MBS company is bigger than another.

## What people see
Between "What we look for" and the blue bridge ending, on cream paper:

    Thirteen companies. Imagine the next.

    2004   2008   2011   2014  ...  2024   2024    next
    [##]   [##]   [##]   [##]       [##]   [##]   : - - :
    MBS    Access Britt- Fin-       Aksh.  Veda   : you? :
    ------------------------------------------------------
    My company is called [ Asha Health             ]
    It uses AI to        [ read scans in villages   ]
    [ Send it to us -> ]
    This is a drawing, not an offer to invest.

1. As the section scrolls into view, a ground line draws from 2004 and the 13 buildings rise in order of year.
2. The last plot is empty, with a dotted outline and the word "yours?".
3. As the founder types a name, a building draws itself on that plot in MBS red with their name under it. The letters choose its shape, so different names usually look different and the same name always looks the same.
4. "Send it to us" opens the contact page with these filled in:
   - Organisation: the company name
   - Topic: "Building with AI" (a new choice in the list)
   - Message: "We're building Asha Health. It uses AI to read scans in villages."
   The founder adds their name and email, can edit everything, and presses Send. Nothing is sent before that.

## Rules
- The five sectors each have one building style and use the colours in the companies menu. All buildings are about the same height, so none looks more important.
- Pointing at a building shows the company name, what it does and its year, all from the existing company data. The count comes from that data too.
- Both fields are optional. With both empty, the button simply opens the contact page.
- Limits: 40 characters for the name, 90 for what it does.
- What they type stays in their browser until they press Send. It is never put in the web address, and is cleared once used.
- Phone: the row slides so the newest companies and the empty plot are in view; people can swipe back to 2004.
- Reduced motion: everything is drawn at once. Without JavaScript: the 13 companies and a plain "Talk to us" link.
- Keyboard and screen readers: normal labelled fields; the buildings are a list of companies; the drawing on the plot is decorative.

## Change to the ending
"Building an AI company?" would now ask the same thing twice in a row. The blue bridge ending stays, with a new heading: "Or just talk to us."

## Approaches
- **The 14th company (picked).** Personal, only MBS could do it, and it leads to an enquiry. Needs careful wording so it isn't read as an offer.
- **A day of real work.** Shows AI checking a document. Proves the headline, but relies on made-up examples.
- **Where it could run.** A map of operations. Uses real data, but surprises least and hints at access to the companies.

## Not included
No accounts, saved drawings, sharing, file uploads, or change to who receives enquiries.

## For the builder
- Draw the buildings as inline SVG, using the same line style as "What we look for". No new libraries.
- Pass the two answers through sessionStorage; the contact form reads them once, then clears them.
- Test: 13 buildings from the data; typing draws the building; the form is filled in; empty fields still work; no sideways page scroll at 320, 390, 768 and 1440 px; the existing accessibility check covers the new section.
- Tests must never send a real enquiry.
