# SnapBrief — Demo Video Script & Shot List (< 3 min)

_Target length: 2:30–2:50. Screen-record the live app in Chrome (desktop,
1280×720 or larger). Voiceover can be recorded live or dubbed after; the
script below is ~380 words ≈ 2:40 at a natural pace. Keep the cursor slow
and deliberate; pause 1 s after each click so cuts are easy._

**Prep before recording**

- [ ] Open the live SnapBrief URL in Chrome, signed out / fresh profile is
      fine (Anonymous Auth is automatic).
- [ ] Have a long sample text ready on the clipboard (a ~600-word article
      or report excerpt works best) and one question typed-ready:
      "What is the main risk mentioned in this text?"
- [ ] If Chrome on the recording machine has Gemini Nano available, the
      on-device pill will show green — ideal. If not, the video still works:
      the cloud path becomes the star and the script's fallback lines apply.
- [ ] Browser zoom 110–125% so text is legible in the video.

---

## Shot list & script

### Shot 1 — Hook (0:00–0:15)
**On screen:** SnapBrief landing view, empty editor, engine status pills
visible at the top.
**Voiceover:**
> "Long articles, reports, and email threads eat your day. SnapBrief turns
> them into a one-minute brief — and it does the thinking on your own
> device first."

### Shot 2 — Paste + on-device status (0:15–0:40)
**On screen:** Paste the long sample text into the editor. Point at the
engine status pills; zoom or highlight the "On-device" pill.
**Voiceover:**
> "I paste a long text. Before I even ask, SnapBrief checks whether
> Gemini Nano is available in this Chrome. The status pills always show
> which engines are ready — on-device, and the cloud."

### Shot 3 — Summarize (0:40–1:05)
**On screen:** Click **Summarize**. Let the result render; linger on the
engine badge and latency under the result.
**Voiceover:**
> "One click — Summarize. The badge under the answer tells me exactly
> which engine produced it and how long it took. When Gemini Nano runs it,
> my text never leaves this browser: private, instant, and it even works
> offline."

### Shot 4 — Key points + Ask (1:05–1:35)
**On screen:** Click **Key points**, then type the prepared question and
click **Ask**. Show both results.
**Voiceover:**
> "Key points gives me the skeleton of the document. And with Ask, I can
> question the text directly — no re-reading, no skimming. Every task goes
> through the same hybrid engine."

### Shot 5 — The fallback moment (1:35–2:05)
**On screen:** Show the hybrid explanation (README diagram or the status
pills). If the recording machine has no Nano, this shot is the live cloud
result from Shot 3/4 — point at the "Cloud" badge instead.
**Voiceover:**
> "Here's the hybrid part. On a machine without Gemini Nano, SnapBrief
> doesn't fail — it falls back automatically to Gemini in the cloud,
> through Firebase AI Logic. Same button, same answer, different engine —
> and the badge is honest about which one ran."

### Shot 6 — Rewrite + History (2:05–2:30)
**On screen:** Run **Rewrite → Friendly** on a stiff paragraph, then open
the History panel showing the saved briefs.
**Voiceover:**
> "Rewrite can make a stiff paragraph friendly, or a casual note formal.
> And everything I generate is saved to my own history in Firestore,
> tied to an anonymous account — no sign-up, and the security rules keep
> it visible only to me."

### Shot 7 — Close (2:30–2:50)
**On screen:** Back to the home view; end card with the app name, live URL,
and repo URL.
**Voiceover:**
> "SnapBrief: on-device first for privacy and speed, cloud when you need
> it, and always honest about which engine answered. Built with Firebase
> AI Logic and Gemini Nano for Build Hybrid AI. Try it live — the link is
> in the description."

---

## Post-recording checklist

- [ ] Total runtime under 3:00.
- [ ] Live URL + repo URL visible in the end card and in the video
      description.
- [ ] No `.env` values, console tokens, or personal data visible in any
      frame (check the browser console isn't shown with the App Check
      debug token in frame).
- [ ] Upload (YouTube unlisted is fine) and paste the link into the Devpost
      form.
