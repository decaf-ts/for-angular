export const COMPONENT_SHELL = `<ion-app class="ion-padding" style="position: relative; height: 100vh">\${story}</ion-app>`;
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
