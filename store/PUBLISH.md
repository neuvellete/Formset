# Formset 1.0.1 publishing guide

## Google Play Console

1. Visit [Play Console registration](https://play.google.com/console/signup) with a Google account you control. The account owner must be at least 18. Choose Personal if you are publishing as an individual. If you represent an organization, use its correct legal information. Review the agreement, pay Google’s one-time US$25 registration fee and follow the identity, email, phone and device verification prompts. Enter these details only in Google's official forms.
2. From **All apps**, select **Create app**. Enter the title from title.txt, choose English (United States) and select **App**. Decide whether to charge before publishing. An app offered for free cannot later become paid under the same package name. Review Google's declarations before you agree.
3. Prepare the publisher contact and support email. Use the English text files in this folder and the PNGs in graphics for the main store listing. Use the Health & Fitness category. The screenshots show the working app with example data in simulated phone viewports.
4. Publish the privacy policy in a publicly accessible location. The kit includes an HTML copy and a Markdown copy. With the public ironforge-trainer repository you can select **Settings → Pages → Deploy from a branch → main → /docs**. Use the URL GitHub displays once the deployment finishes. Verify that it works while signed out, refers to the correct app and has a working contact method. Use that URL in Play Console. The authenticated Cloud download page is unsuitable for this field.
5. In **App content**, review the declaration notes below. Complete the content rating, target audience and other forms accurately. Google may change the menu names or require more information based on your account.
6. Open **Testing → Internal testing → Create new release**. Read the signing note below before enrolling. Upload Formset-1.0.1.aab from the kit. This is the Android App Bundle, version code 2, target API 36, package app.formset.training. Upload only the AAB to the release field. The package ID becomes permanent after the first accepted upload. Google must confirm availability. Add the release notes and save the draft.
7. Before rollout, test on real devices. Confirm that the animated demonstrations play, the keyboard and Back controls work, the plan resumes after closing, and the app works with airplane mode on. Check Privacy policy and Clear my data. Review the pre-launch report. Internal testing does not satisfy Google's separate closed testing requirement.
8. New personal developer accounts created after November 13, 2023 generally need at least 12 testers opted in to a closed test continuously for at least 14 days. Collect feedback, improve the app and apply for production access from the dashboard. Production approval and review are separate steps.

## Choosing the signing key

The Android bundle uses the same certificate as the original direct-install APK. A bundle's upload signature is separate from the signature on devices after Google distributes it.

To update the original sideloaded app in place, use Play App Signing's option to provide the existing signing key, following Google's encrypted export and import process. Compare the installed app signing certificate with the certificate below. If Google generates a new key, existing sideloaded installations may need to be removed before installing the Play version. That can erase workout history. Avoid uninstalling the only copy of important records.

Original direct-install certificate SHA-256
6e:a0:aa:02:05:a2:ce:bc:ae:07:d1:c2:bc:3a:d7:5b:00:0e:ce:61:83:b7:ae:86:b8:17:34:6f:58:b9:c4:51

The signing key and password are excluded from every download. Back them up privately in secure owner-controlled storage before retiring the build workspace. Never put them in GitHub or chat. If Play generates a new app signing key, keep the upload key for subsequent submissions. Google offers an upload key reset process for lost upload keys.

## App content review notes

These notes describe this build. The publisher must confirm the answers and any developer services added before submission.

- **App access**. No sign-in or paid access. The first screen lets a reviewer open Exercises immediately. A sample plan can use age 26, weight 72 kg and height 173 cm.
- **Health apps declaration**. The app records exercise routines and supports workout planning. Select the applicable Activity and Fitness feature. Review Nutrition and Weight Management against the current form and your positioning of the Get lean goal. There are no meal plans, wearable connections or medical services.
- **Data safety**. The app uses age, body measurements, preferences and workout records locally. This Android build has no Internet permission, ad SDKs, analytics, crash reporting, Health Connect or user accounts. No app data is sent off the device by this build. Verify this remains accurate when submitting.
- **Audience and ratings**. The plan form accepts ages 13 through 99 and gives supervision advice for teens. Select the actual intended audience and comply with applicable local children's rules. There are no ads or in-app purchases. Review photo rights, product name and any other publisher requirements before release.

## Official references

- [Registration and fee](https://support.google.com/googleplay/android-developer/answer/6112435)
- [Personal-account testing](https://support.google.com/googleplay/android-developer/answer/14151465)
- [Play App Signing](https://support.google.com/googleplay/android-developer/answer/9842756)
- [Health declarations](https://support.google.com/googleplay/android-developer/answer/14738291)
- [Privacy policy](https://support.google.com/googleplay/android-developer/answer/10144311)
- [Target API](https://support.google.com/googleplay/android-developer/answer/11926878)
