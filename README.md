# EVOKE® Vision — One Page Financial Plan Generator

A client-side React application for Modern Wealth LLC that collects financial data via a 7-step wizard and generates a professionally formatted one-page PDF plan.

## Tech Stack

- **React 18** + **Vite** — UI framework and build tool
- **Tailwind CSS** — styling
- **@react-pdf/renderer** — client-side PDF generation (landscape US Letter)
- **recharts** + **html2canvas** — charts captured as images for the PDF
- **@emailjs/browser** — sends completed plan data to the advisor via email

## Setup

```bash
npm install
```

## Run Locally

```bash
npm run dev
```

Open http://localhost:5173/one-page-plan/ in your browser.

## Build for Production

```bash
npm run build
```

Output is in the `dist/` directory.

## EmailJS Configuration

Copy `.env.example` to `.env` and fill in your EmailJS credentials:

```
VITE_EMAILJS_SERVICE_ID=service_xxxxxxx
VITE_EMAILJS_TEMPLATE_ID=template_xxxxxxx
VITE_EMAILJS_PUBLIC_KEY=xxxxxxxxxxxxxxx
```

To set up EmailJS:
1. Create an account at https://www.emailjs.com
2. Connect a Gmail or Outlook email service
3. Create an email template that accepts the plan data fields
4. Copy the Service ID, Template ID, and Public Key into `.env`

## WordPress Deployment

1. Run `npm run build`
2. Upload the contents of `dist/` to your WordPress server at `/one-page-plan/`
3. Create a WordPress page with slug `one-page-plan`
4. In Elementor, select the **Canvas** page template
5. Add an HTML widget with:

```html
<style>
  .elementor-section-wrap, .elementor-inner, .elementor-container {
    padding: 0 !important; margin: 0 !important;
  }
  body { overflow: hidden; }
</style>
<iframe
  src="/one-page-plan/index.html"
  style="position: fixed; top: 0; left: 0; width: 100vw; height: 100vh; border: none; z-index: 9999;"
  title="One Page Financial Plan">
</iframe>
```

6. Publish and test at https://modernwealthllc.com/one-page-plan/

## Architecture

- **7-step wizard**: Values → Cash Flow → Goals → Asset Allocation → Net Worth → Tax Location → Action Items
- **localStorage**: Auto-saves form progress between sessions
- **PDF generation**: Charts rendered off-screen via recharts, captured as PNG via html2canvas, embedded in the PDF via @react-pdf/renderer
- **Email**: Plan data sent to advisor on generation via EmailJS (fire-and-forget)
- **No backend**: Fully client-side application
