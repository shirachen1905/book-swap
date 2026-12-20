## N · minSdk 31 made the theme fallback dead code
Generated:  app/build.gradle.kts, minSdk = 31 (Claude)
Why wrong:  no device below Android 12 could run the app, so the seed-color fallback in Theme.kt (M10) was never used or tested
Found by:   teammate review on the CI pull request
Fix:        minSdk = 26
Rule:       minSdk 26 in SPEC.md section 5