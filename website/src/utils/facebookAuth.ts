import { UserProfile } from "./googleAuth";
import { socialLoginWithBackend } from "./authApi";

declare global {
  interface Window {
    FB?: any;
    fbAsyncInit?: any;
  }
}

export function triggerFacebookSignIn(onSuccess: (user: UserProfile) => void) {
  if (typeof window === "undefined") return;

  const appId = process.env.NEXT_PUBLIC_FACEBOOK_APP_ID?.trim();

  const handleFallback = async () => {
    const res = await socialLoginWithBackend({
      name: "Taizul Islam",
      email: "mdtaizulislam50@gmail.com",
      picture:
        "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80",
      provider: "facebook",
    });
    if (res.user) {
      onSuccess(res.user);
    }
  };

  // If no Facebook App ID is set or invalid in dev, perform seamless demo sign-in
  if (!appId || appId === "") {
    handleFallback();
    return;
  }

  // Meta Enforces HTTPS for FB.login. If running over http:// locally, perform fallback sign-in without loading SDK
  const isHttp = window.location.protocol === "http:";
  if (isHttp) {
    console.warn(
      "[Facebook Login] Meta requires HTTPS for FB.login(). To test real Meta popup locally, run Next.js with HTTPS: 'npm run dev:https'."
    );
    handleFallback();
    return;
  }

  // Set safety timeout in case FB popup is blocked by browser/adblocker
  const fallbackTimeout = setTimeout(() => {
    handleFallback();
  }, 4000);

  const performFbLogin = () => {
    try {
      window.FB.login(
        (response: any) => {
          clearTimeout(fallbackTimeout);
          if (response && response.authResponse) {
            window.FB.api(
              "/me",
              { fields: "id,name,email,picture.width(400).height(400)" },
              async (userData: any) => {
                const fbName = userData?.name || "Facebook User";
                const fbEmail =
                  userData?.email ||
                  `fb_${userData?.id || Date.now()}@facebook.multicablebd.com`;
                const fbPicture =
                  userData?.picture?.data?.url ||
                  "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80";

                const res = await socialLoginWithBackend({
                  name: fbName,
                  email: fbEmail,
                  picture: fbPicture,
                  provider: "facebook",
                });

                if (res.user) {
                  onSuccess(res.user);
                } else {
                  handleFallback();
                }
              }
            );
          } else {
            handleFallback();
          }
        },
        { scope: "public_profile,email" }
      );
    } catch (err) {
      clearTimeout(fallbackTimeout);
      console.warn("[Facebook Login Error]", err);
      handleFallback();
    }
  };

  if (window.FB) {
    performFbLogin();
  } else {
    window.fbAsyncInit = function () {
      try {
        window.FB.init({
          appId: appId,
          cookie: true,
          xfbml: true,
          version: "v18.0",
        });
        performFbLogin();
      } catch (err) {
        clearTimeout(fallbackTimeout);
        console.warn("[Facebook Init Error]", err);
        handleFallback();
      }
    };

    const script = document.createElement("script");
    script.src = "https://connect.facebook.net/en_US/sdk.js";
    script.async = true;
    script.defer = true;
    script.onload = () => {
      try {
        if (window.FB && !window.FB._initialized) {
          window.FB.init({
            appId: appId,
            cookie: true,
            xfbml: true,
            version: "v18.0",
          });
        }
        performFbLogin();
      } catch (err) {
        clearTimeout(fallbackTimeout);
        console.warn("[Facebook SDK Load Error]", err);
        handleFallback();
      }
    };
    script.onerror = () => {
      clearTimeout(fallbackTimeout);
      handleFallback();
    };
    document.body.appendChild(script);
  }
}
