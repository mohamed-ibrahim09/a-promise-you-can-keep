# A Promise You Can Keep

Before an autistic child hears a promise, this app checks who can really keep it, and offers one the parent can keep.

A parent types: *"I promise the guests leave at nine."* Only the guests can promise that. The app offers: *"I don't know when they will leave. You can say goodbye and go to your room whenever you want."* At 9:20 the guests are still there. The first promise is broken. The second still holds.

Works in Egyptian Arabic (right to left) and English. An entry for AWS **Amplify Your Ideas**, Social Good.

> **Please do not use this with a child yet.** The wording is a draft and no autism specialist has reviewed it. No child or family has used the app. Every name and story here is made up.

## How it works

**The AI labels. Code decides. Sentences written in advance do the talking.** No AI text ever reaches a child.

1. Amazon Bedrock labels each claim: what it is about, who controls it, how certain it sounds. The answer must match a strict format or it is thrown away.
2. [`src/core/rules.ts`](src/core/rules.ts), plain TypeScript, decides what to do.
3. [`src/core/wording.ts`](src/core/wording.ts) holds every sentence the app can offer.

| Who controls it | What happens |
|---|---|
| The parent | The sentence stays |
| Someone else, or nobody | An honest line, plus something the parent has confirmed is true this time |
| Nothing confirmed | The app asks the parent and offers no line |
| Unclear, or an invalid AI answer | "Not checked" |

If the AI is down or over its daily limit, simple keyword rules take over and the page says "basic check only". The demo needs neither the AI nor the database.

## Explaining a change

On **Explain a change**, a parent describes what will be different: *"We are not going to school tomorrow. We are going to Grandma's."* The app puts together cards for it.

- **The AI only picks.** It chooses up to three kinds of change from a fixed list of eight. Any other answer is thrown away. The parent can correct the choice.
- **The sentences are in [`src/core/changes.ts`](src/core/changes.ts).** The one exception is a card that quotes the parent's own words as the plan, marked as not checked. It is left out when a simple keyword check finds something no plan can decide, such as pain.
- **A card that promises something waits** until the parent says it is true this time.
- **The parent reads every card first,** and can reword it or take it out.

How often the AI picks the right kind has not been measured yet.

## Run it

Needs Node.js 22.12 or newer. No AWS account needed.

```bash
npm ci
npm run dev        # http://localhost:3000
npm test           # rules, AI output checks, limits and row security in a real in-memory Postgres
npm run eval       # keyword check on the test sentences
```

Sign-in and saved cards need the backend: with Docker running and AWS CLI 2.43 or newer, use `aws amplifygen3 local run` in place of `npm run dev`.

## Saved cards

A parent can make an account and keep cards for another evening.

- **Asked again every time.** A line that leans on "the room is free" cannot be shown until the parent says it is true this evening.
- **A card the child has seen never changes.** An edit makes a new version, which opens with what is different. The database enforces this, not just the page.
- **The child's choices stay.** An edit cannot remove the last line under "Your choice".
- **One family never sees another's cards.** Row level security is on for every table. CI signs up two made-up families on Amplify's own local backend and checks it: [`scripts/check-families.mjs`](scripts/check-families.mjs).

## Results so far

The keyword check offered another line for 20 of 23 sentences that promise too much, marked 3 as not checked and let none through. It also changed 3 of 17 fine sentences. **That score is too kind:** whoever wrote the keywords had seen the sentences. The AI has not been scored on Bedrock yet. See [`eval/results`](eval/results) and the Test results page.

## On AWS

[`infra/template.yaml`](infra/template.yaml) is the whole project in one CloudFormation stack:

- an Amplify Gen 3 app (hosting and Postgres) with production and preview
- one Bedrock model, pinned, so nothing dearer can be called
- one least-privilege role per environment
- a deploy role that only the `main` branch of this repository can use, with no stored keys
- logs that expire, and an optional budget email

### First time

1. Use AWS CLI 2.43 or newer, signed in to your own account, in `us-east-1`.
2. Put your GitHub names and IDs in [`infra/parameters.json`](infra/parameters.json). `gh api repos/OWNER/REPO --jq '.owner.id, .id'` prints the IDs.
3. Create the stack. This makes IAM roles and an app in your account.

   ```bash
   aws cloudformation deploy --region us-east-1 --stack-name promise-you-can-keep --template-file infra/template.yaml --parameter-overrides file://infra/parameters.json --capabilities CAPABILITY_IAM
   ```
   In an account that has never used Amplify Gen 3, the first try can fail with "Unable to assume the role 'AmplifyGen3ServiceRole'". Amplify has just made that role and it is not ready yet. Delete the rolled-back stack and run the command again.
4. Save the stack's `DeployRoleArn` and `DeployRegion` outputs as the GitHub Actions variables `AWS_DEPLOY_ROLE_ARN` and `AWS_REGION`.
5. Check that your account may use the model. Anthropic models are refused for accounts in countries Anthropic does not support, and the app then stays on "basic check only". To use another model, change `BedrockProfileId` and `BedrockModelId`.

Deleting the stack keeps the app and its database on purpose. Delete those in the Amplify console.

### CI and deploy

[`ci-cd.yml`](.github/workflows/ci-cd.yml) tests, builds and lints on every pull request. A push to `main` deploys to preview. Production only happens by hand: **Actions > CI and deploy > Run workflow > production**. Stack changes are also applied by hand, so a workflow can never change its own permissions.

### Cost

| Part | Cost | Why |
|---|---|---|
| Hosting, Postgres | $0 on the Amplify Basic plan | It pauses at its allowance and does not bill |
| Builds | $0 on Amplify | They run on GitHub, because Amplify counts build time as compute |
| Pages | Almost no compute | All are static files; only a typed check, or opening saved cards, runs code |
| AI | At most about $3.30 a month | 220 calls a day across both environments, up to 700 output tokens each, at $0.11 in and $0.55 out per million tokens (Claude Haiku 5.5, US profile, December 2026). Typical use is far lower |

The daily limit is counted in the database before each AI call. If it cannot be counted, the AI is not called.

## Privacy

Checking a promise stores and logs nothing the parent typed. The limit keeps a hash of the visitor's address, made with a random value that is replaced each day.

An account holds an email, a password hash and the card lines the parent chose to save, which can include their own words. The app asks for no names, no photos, no diagnosis and no age. **Delete my account** removes all of it from the live database at once.

Email addresses are not verified yet, so a mistyped address can open an account but cannot reset its password.

## Not built yet

The guest link, and a comparison with a plain AI prompt.

## Similar work

[Overreach](https://github.com/ashtonfang1/overreach) checks whether student writing claims more than its source. RoutinePals and VizyPlan make routines and social stories.

## Licence

[MIT](LICENSE)
