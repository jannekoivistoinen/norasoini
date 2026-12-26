# Testers

Who the simulated testers are for norasoini.fi. `/damngood-loop:user-test` reads this file and keeps the saved panel at the bottom up to date. Edit the segments by hand; the panel is rebuilt when you delete it.

## What is being tested

- Product: website norasoini.fi, Nora Soini's therapy practice in Espoo. Finnish (default, no prefix) and English (/en). Pages: home, services (with prices), about, contact. The separate pricing page was removed 26.12.2026. Booking opens an external booking dialog ("Varaa aika") or the contact form.
- Preview: `npm run build && npm run start` on http://localhost:3000 (cloud sessions: the Font Awesome registry in .npmrc is unreachable; install with the public npm registry without committing the lockfile), or the Vercel preview of the pull request.
- Production: https://www.norasoini.fi (blocked from cloud containers; build origin/main locally as the production stand-in).

## Customer segments

People who come to Nora for therapy, not the site's owner. Biggest first. Shares are guesses (no analytics in this repo); confirm with Janne or Nora.

1. Stressed or exhausted working adults in the Espoo and Helsinki area (guess, confirm): 30 to 55, Finnish, phone in the evening. Want to know what short-term therapy is, the price, whether Kela pays, and how to book. Source: situations cards, FAQ.
2. People at a turning point in life (guess, confirm): 45 to 65, Finnish, desktop or phone, unsure therapy is "for them". Want confidentiality, how long it lasts, whether they can talk first. Source: testimonials (Jenni, Katja 57), about page.
3. People looking for craniosacral therapy for tension, sleep or restlessness: Finnish, phone. Want what it is, what happens (clothed?), price and where. Source: craniosacral copy and testimonials.
4. English-speaking residents of Espoo (expats): English, phone. Want online sessions, price, how to pay and book. Source: English site version.
5. People comparing costs or using an employer wellbeing benefit (guess, confirm): Finnish, desktop. Want the full price list including the combination session, Kela, cancellation terms. Source: services page and FAQ.

## Core tasks

1. Find the price and length of a session (including the combination session).
2. Find where the practice is and whether sessions can be online.
3. Understand what short-term therapy or craniosacral therapy is and whether it suits you.
4. Find out whether you can talk with Nora before committing.
5. Start a booking (booking dialog, contact form or email).

## Saved panel

1. Sanna - stressed working adult, Finnish, phone 390x844, weekday evening. Needs: what short-term therapy is, price, Kela, how to book.
2. Pekka - man at a turning point (recent divorce), 58, Finnish, desktop 1440x900. Needs: confidentiality, whether he can talk before committing, how long therapy lasts.
3. Laura - looking for craniosacral therapy for poor sleep, Finnish, phone 390x844. Needs: what happens in a session, price, where it is.
4. Daniel - expat in Espoo, English, phone 390x844. Needs: online sessions, price, how to pay, how to book.
5. Riitta - comparing costs with an employer wellbeing benefit, Finnish, desktop 1440x900. Needs: combination session price and length, Kela, cancellation terms.
