# ARKAX • static build for Porkbun

Port of the ARKAX Design Site, version 37 (8cf9a119). This source bundle does not include ChatGPT hosting credentials, authentication, or server code. Public static files are served from the repository root. The image assets are stored at the repository root or under /services and /experience.

Build from this directory with Node 22+: `npm ci && npm run build && npm test`. Use the hashed stylesheet and script emitted into /assets together with the associated HTML. The visuals, English and Spanish controls, privacy page, and in-page navigation are derived from the Sites design. Project inquiries use the existing ARKAX Web3Forms integration. Test only against mocked requests unless ARKAX has authorized a real test.
