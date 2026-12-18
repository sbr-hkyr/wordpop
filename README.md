# WordPop

Practice 63 words across eight letter groups. This independent starter set draws on Oxford Phonics World 1 and adds practice words. Pictures use device emoji. Listen plays US English MP3 clips generated with Google Translate text-to-speech. The browser voice is a backup. For new words add audio/word.mp3, then restart the local server.

## Play

Open index.html locally. To share on a trusted Wi-Fi network, open this folder in VS Code and run `node serve.cjs` in the terminal. Use the printed network address on your phone. Keep the laptop awake. Stop the terminal server with Ctrl+C. Only one server can use port 8080 at once.

Cards let you hide the word and listen. Match four pairs for 40 points. Letter hunt has six questions worth 10 each. For X, look at the end of the word. You can retry mistakes. Enter a unique nickname to share points across devices. Nicknames are public and case-insensitive. Anyone using the same nickname shares the score. Guest points last until reload or player change. Previous anonymous points stay separate. The leaderboard shows the top 50 and your own rank. Use Refresh for new scores. Pending points retry in the same browser.

The score service runs separately on Sites with D1. Named play requires the published GitHub Pages origin. Local previews support guest play. This casual leaderboard does not verify identity or prevent fabricated scores.

## GitHub Pages

1. In VS Code Source Control, review the staged files and commit with a message such as "Build WordPop phonics games".
2. Choose Publish Branch or Publish to GitHub, sign in and choose the repository name and visibility. Public repositories make the code visible to everyone.
3. On GitHub open Settings → Pages → Deploy from a branch. Choose main and / (root), then save.
4. Once deployed, use Visit site and share that address. The laptop can be turned off.

## Customize

Edit groups in game.js. Each entry is a lowercase word directly followed by one emoji. Keep pictures distinct and include at least six words per group. Check that each emoji is easy to identify on the devices used in class.

Book reference https://online.flipbuilder.com/xtrvf/dsfl/
