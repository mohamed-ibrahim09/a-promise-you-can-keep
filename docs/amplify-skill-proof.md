# Where the AWS Amplify skill was used

The `aws-amplify` skill comes from the AWS Agent Toolkit, `aws/agent-toolkit-for-aws`. It was installed on 24 December 2026.

**To do:** add a screenshot of the installed skill here.

| Decision | What the skill said |
|---|---|
| `amplify.jsonc` and the build command | Next.js builds through `@aws-amplifygen3/adapter-nextjs` into `.amplify`; `npm run build` alone cannot be deployed |
| Demo without a database | The Basic plan's backend pauses after 7 unused days or when its hours run out |
| Limits in our own database | The Basic plan has no custom firewall rate rules |
| Table security in `migrations/` | Every table gets grants and row level security in the migration that creates it |
| Server calls to the database | Signed with the environment's role, with no secret key |
| Roles in `infra/template.yaml` | Trust and permission statements for `amplifygen3.amazonaws.com`, per environment, in scoped mode |
| Bedrock integration | A pinned model limits access to that model; always set the output limit |
| GitHub Actions | OIDC, tests before deploying, and `deploy --prebuilt` |
