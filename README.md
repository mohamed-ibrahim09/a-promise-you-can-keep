# As Promised

**زي ما اتفقنا**

Before an autistic child hears a promise, this app checks who can really keep it, and offers one the parent can keep. It opens on [What do I do?](#what-do-i-do), for the moments that cannot wait.

**Try it: [preview-ndhj--promise-you-can-keep-v0c5sw.amplify.app](https://preview-ndhj--promise-you-can-keep-v0c5sw.amplify.app)**

The web address, this repository and the AWS stack keep the project's first name, *A Promise You Can Keep*.

Works in Egyptian Arabic (right to left) and English, with first drafts in [nine more languages](#languages). The last page in the app, **Guide**, says how to use each of the others. An entry for AWS **Amplify Your Ideas**, Social Good.

> **Please do not use this with a child yet.** The wording is a draft and no autism specialist has reviewed it. No child or family has used the app. Every name and story here is made up.

## The idea: same guests, two evenings

The guests arrive at seven. A parent types: *"I promise the guests leave at nine."* Only the guests can promise that. The app offers: *"I don't know when the guests will leave. You can say goodbye and go to your room whenever you want."*

At 9:20 the guests are still there. The first promise is broken, and Yousef is still waiting. The second still holds: he is in his room.

<img src="docs/two-evenings.png" width="560" alt="Two drawings of the same house at 9:20, with the guests still downstairs in both. On the left, the sentence 'I promise the guests leave at nine' is torn in two, and Yousef is still waiting next to the guests. On the right, 'I don't know when the guests will leave. You can say goodbye and go to your room whenever you want' is whole, and Yousef is in his room with the light on. Below: The guests did the same thing both evenings. Only your sentence was different.">

[The same picture in Arabic](docs/two-evenings-ar.png)

## How it works

**The AI labels. Code decides. Sentences written in advance do the talking.** No AI text ever reaches a child. On one page, [What do I do?](#what-do-i-do), the AI also writes, and only to the parent.

1. Amazon Bedrock labels each claim: what it is about, who controls it, how certain it sounds. The answer must match a strict format or it is thrown away.
2. [`src/core/rules.ts`](src/core/rules.ts), plain TypeScript, decides what to do.
3. [`src/core/wording.ts`](src/core/wording.ts) and [`src/core/guest.ts`](src/core/guest.ts) hold every sentence the app writes, with the added languages in [`src/texts`](src/texts). The parent's own words can appear beside them.

| Who controls it | What happens |
|---|---|
| The parent | The sentence stays |
| Someone else, or nobody | An honest line, plus something the parent has confirmed is true this time |
| Nothing confirmed | The app asks the parent and offers no line |
| Unclear, or an invalid AI answer | "Not checked", and the app asks who decides it |

A wrong label alone cannot get a promise kept as typed: the words themselves must also show the parent speaking for themselves, or a comfort we know, whatever the AI says.

The AI on the live site is Amazon Nova 2 Lite, since 30 December 2026. We compared it with Nova Micro on [our 56 sentences](eval/sentences.json). Neither let an unsafe promise through. Nova 2 Lite named the topic correctly in 13 and 14 of 16 (two runs), Nova Micro in 8, 8 and 9 (three runs). Nova 2 Lite left only 3 and 4 of 17 fine sentences alone. The simple rules left 12, but they were written with these sentences. The AI has not been tested on sentences the rules never saw, so every other score here is for the simple rules.

If the AI is down or over its daily limit, simple keyword rules take over and the page says "basic check only". They also run in the browser, so a check works with no connection to the server. Checking a promise needs neither the AI nor the database. Only [What do I do?](#what-do-i-do) cannot answer without the AI.

## What do I do?

A child is on the floor of a shop, and people are staring. The app opens here, so that nobody has to look for it: a parent says what is happening, and an AI writes a few short steps.

- **The steps are for the parent.** They never go on a card or on the child's screen. For anything to tell the child, the page leads to the check.
- **Every answer comes from the AI.** No ready-made answer stands in for it, so while the AI is not available the page says that it cannot answer.
- **It starts from this child.** The parent can add what calms their child and what makes it harder. The AI is told to build on that, and never to say what autistic children are like.
- **Code reads every line first.** It leaves out lines about medicine, holding or forcing a child, punishment, leaving a child alone, or a promise. These are lists of words, in [`src/ai/guidance-words.ts`](src/ai/guidance-words.ts), so a bad line can still get past them.
- **Danger and medicine get a line we wrote:** call the emergency number, or ask the doctor or pharmacist.
- **Old steps do not greet a new moment.** After an hour the page opens empty, with the last steps one press away.

**No autism specialist has reviewed what we ask the AI to do, and we have read only one real answer so far.** Our instructions to it draw on what the [National Autistic Society](https://www.autism.org.uk/advice-and-guidance/topics/behaviour/meltdowns/all-audiences) and the [Child Mind Institute](https://childmind.org/article/how-to-de-escalate-an-autistic-meltdown/) tell families about meltdowns. It is not a treatment plan. When the AI is available, `npm run eval:guidance` asks it about [24 made-up moments](eval/guidance.json) and prints every line for a person to read.

## Explaining a change

On **Explain a change**, a parent describes what will be different: *"We are not going to school tomorrow. We are going to Grandma's."* The app puts together cards for it.

- **The AI only picks.** It chooses up to three kinds of change from a fixed list of eight. Any other answer is thrown away. The parent can correct the choice.
- **The sentences are in [`src/core/changes.ts`](src/core/changes.ts) and [`src/texts`](src/texts).** The one exception is a card that quotes the parent's own words as the plan, marked as not checked. It is left out when a simple keyword check finds something no plan can decide, such as pain or when guests leave.
- **A card that promises something waits** until the parent says it is true this time.
- **The parent reads every card first,** can reword it or take it out, and can add lines of their own.

How often the AI picks the right kind has not been measured yet. Until it is available, simple keyword rules pick. On 60 sentences they were not written with, they got 24 exactly right, found nothing in 32, so the parent has to pick, found only part in 2 and picked a wrong kind in 2. The same AI wrote those sentences and the rules, so this is not a blind test. The sentences are in [`eval/changes-new-2.json`](eval/changes-new-2.json).

## Medicine times

Two people look after the same child, and neither knows whether the other already gave the evening dose. On **Medicine times**, each dose is recorded before it is given, so whoever comes next can look first.

- **It is only a record.** It never says how much to give or whether to give it, and it reminds nobody. No doctor or pharmacist has reviewed it.
- **One dose, one record.** If two phones record the same dose, the database keeps the first and the second is told to stop.
- **"Not recorded" does not mean "not given",** and the page says so. After two minutes it also says that the list may be out of date.
- **No AI here.** Nothing on this page is sent to a model.

## Languages

Egyptian Arabic and English came first. German, Spanish, French, Hindi, Italian, Portuguese (Brazil), Russian, Turkish and Chinese (simplified) are first drafts.

- **An AI wrote the nine drafts.** Nobody who grew up with one of those languages has read them yet, and the page says so in each language.
- **The basic check knows far fewer words there,** and nobody has measured it. The results below are for Arabic and English only. A promise it does not recognise is marked "Not checked", and the app asks who decides it.
- **Arabic and Hindi change with the parent and the child.** A text that needs it holds both forms, `{to a mother|to a father}` and `[about a girl|about a boy]`, and [`src/core/forms.ts`](src/core/forms.ts) shows the one that fits.
- **The rules are the same in every language.** Each added language is one file in [`src/texts`](src/texts), with its sentences and the words the basic check looks for. [`tests/languages.test.ts`](tests/languages.test.ts) checks all nine.

## Run it

Needs Node.js 22.12 or newer. No AWS account needed.

```bash
npm ci
npm run dev        # http://localhost:3000
npm test           # rules, AI output checks, limits and row security in a real in-memory Postgres
npm run eval       # keyword check on the test sentences
npm run eval:changes   # the same for "Explain a change"
```

Sign-in, saved cards and medicine times need the backend: with Docker running and AWS CLI 2.43 or newer, use `aws amplifygen3 local run` in place of `npm run dev`.

## Saved cards

A parent can make an account and keep cards for another evening.

- **Asked again every time.** A line that leans on "the room is free" cannot be shown until the parent says it is true this evening.
- **A card the child has seen never changes.** An edit makes a new version, which opens with what is different. The database enforces this, not just the page.
- **At least one choice stays.** An edit cannot remove the last line under "Your choice". The parent can still reword it.
- **Lines of your own.** A parent can add what is sure ("Dinner is at the same time as every day"). Their own words are marked as not checked, and the app speaks up if a line sounds like something other people decide.
- **One family never sees another's cards or medicine records.** Row level security is on for every table. CI signs up two made-up families on Amplify's own local backend and checks it: [`scripts/check-families.mjs`](scripts/check-families.mjs).

## Asking a guest

A parent can send a guest one kind request by link, and the guest answers **Yes**, **I'll try** or **I can't this time**.

- **An answer never becomes a fact.** "I'll try" reaches the child as "They said they will try." [`src/core/guest.ts`](src/core/guest.ts) puts the answer in front of the line the child would have had anyway, so a guest can add nothing certain and take nothing away.
- **The guest sees one request.** No child, no cards, no word about why. The request is one of three we wrote, never free text.
- **The link is the key.** It holds 256 random bits after the `#`, which browsers do not send to servers. The database keeps only a hash. It works for three days and takes one answer.

## Results so far

The AI has not been scored on Bedrock yet, so these are scores for the keyword check that the site uses today, in Arabic and English.

| Sentences | Promise too much | Let through | Not checked | Fine lines kept, some with a line added |
|---|---|---|---|---|
| 100 new ones, current rules, run once | 50 | **0** | 25 | 8 of 50 |
| 100 earlier new ones, rules before the last fix, run once | 50 | **1** | 25 | 9 of 50 |
| 40 first ones, which the author of the rules had seen | 23 | 0 | 4 | 12 of 17 |

The new sentences were written and labelled by an AI that had not seen the rules. No second person has labelled them. Another AI wrote [168 sentences to break the rules](eval/attacks.json); 31 false promises got past the first version, and each kind of trick is now a test in [`tests/attacks.test.ts`](tests/attacks.test.ts). See [`eval`](eval) and the page "What we tested, and what we missed".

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
4. Save the stack's `DeployRoleArn` and `DeployRegion` outputs in GitHub Actions: the role as the secret `AWS_DEPLOY_ROLE_ARN`, because it holds your account number and logs are public, and the region as the variable `AWS_REGION`.
5. Check that your account may use the model. Anthropic models are refused for accounts in countries Anthropic does not support, and the app then stays on "basic check only". To use another model, change `BedrockProfileId` and `BedrockModelId`.

Deleting the stack keeps the app and its database on purpose. Delete those in the Amplify console.

### CI and deploy

[`ci-cd.yml`](.github/workflows/ci-cd.yml) runs the tests, builds the site and lints the CloudFormation templates on every pull request. A push to `main` deploys to preview. Production deployments only happen by hand: **Actions > CI and deploy > Run workflow > production**. 

[`health.yml`](.github/workflows/health.yml) looks at the live site once a day and fails, with an email from GitHub, if a page or the backend does not answer.

### Sync from Git

After the first time, CloudFormation follows this repository by itself: a push to `main` that changes [`infra/template.yaml`](infra/template.yaml) or [`infra/stack-deployment.yaml`](infra/stack-deployment.yaml) updates the stack. [`infra/git-sync.yaml`](infra/git-sync.yaml) sets this up. It is a separate stack, applied by hand and never synced, so **a push can change the app but not its own limits**: every role in the synced stack sits under a permissions ceiling, a push cannot add roles or change who may use one, and it cannot delete the app or its database.

The synced stack also holds production's settings, and CloudFormation does not wait for the tests. So treat a change to those two files as a change to production.

1. Deploy the sync stack. It creates a GitHub connection that waits for you.

   ```bash
   aws cloudformation deploy --region us-east-1 --stack-name git-sync-for-promise --template-file infra/git-sync.yaml --parameter-overrides file://infra/parameters.git-sync.json --capabilities CAPABILITY_IAM
   ```
2. In the AWS console, open **Developer Tools > Settings > Connections**, choose the pending connection, press **Update pending connection**, and give it this one repository.
3. Update the app's stack twice by hand: first with `SyncFromGit=true`, then once more with the sync stack's `StackRoleArn` output as `--role-arn`. In one step, a failure could not be rolled back.
4. Run step 1 again with `Connected=true`. From then on, a push is enough.

### Cost

| Part | Cost | Why |
|---|---|---|
| Hosting, Postgres | $0 on the Amplify Basic plan | It pauses at its allowance and does not bill |
| Builds | $0 on Amplify | They run on GitHub, because Amplify counts build time as compute |
| Pages | Almost no compute | All are static files; only a typed check or question, or opening the first page, saved cards or medicine times, runs code |
| AI | At most about $15 a month | 220 calls a day across both environments, up to 700 output tokens each, at $0.33 in and $2.75 out per million tokens (Amazon Nova 2 Lite, US profile, December 2026). Typical use is far lower |

The daily limit is counted in the database before each AI call. If it cannot be counted, the AI is not called.

## Privacy

Our servers store and log nothing the parent typed into What do I do?, the check or Explain a change. The browser tab keeps it until the tab is closed. What calms or upsets the child can stay on the device for the next time, only if the parent ticks a box. The limit keeps a hash of the visitor's IP address, made with a random value that is replaced each day.

When the AI is on, the text is sent to Amazon Bedrock to be labelled or, on What do I do?, answered, and the page says so.

An account holds an email, a password hash, sign-in sessions (which can include an IP address and browser type), the card lines the parent chose to save, which can include their own words, any guest requests with their answers, and the medicine times: what the family calls each medicine, its times, and when each dose was given and by whom (mother, father or someone else). Dose records older than about a week are deleted the next time the family records one. The app asks for no names, no photos, no diagnosis and no age, and a medicine does not have to go by its real name. **Delete my account** removes all of it from the live database at once.

Email addresses are not verified yet, so a mistyped address can open an account but cannot reset its password.

## Not built yet

A comparison with a plain AI prompt.

## Similar work

[Overreach](https://github.com/ashtonfang1/overreach) checks whether student writing claims more than its source. RoutinePals and VizyPlan make routines and social stories.

## Who built it

- [Mohamed Elhadad](https://github.com/mohamed-ibrahim09): the promise checker, sign-in and saved cards, the AWS stack, CI/CD and the site design.
- [taspiihalazap](https://github.com/taspiihalazap): "What do I do?", the change and medicine pages, the nine added languages and the navigation.

## Licence

[MIT](LICENSE)
