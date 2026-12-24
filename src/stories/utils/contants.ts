export const COMPONENT_SHELL = `<ion-app style="position: relative; height: 100vh; overflow-y: auto; padding: 1rem">\${story}</ion-app>`;
export const PAGE_SHELL = `
          <ion-app>
            <ion-content [fullscreen]="true">
               <main>
                <ngx-decaf-container>
                  <ngx-decaf-card  color="transparent">
                    \${story}
                  </ngx-decaf-card>
                </ngx-decaf-container>
              </main>
            </ion-content>
          </ion-app>`;

/** Page shell of a framed story: keeps the `ion-content` (infinite lists scroll on it), the frame brings the card. */
export const FRAMED_PAGE_SHELL = `<ion-app><ion-content [fullscreen]="true" style="--padding-top: 1rem; --padding-bottom: 1rem; --padding-start: 1rem; --padding-end: 1rem">\${story}</ion-content></ion-app>`;
