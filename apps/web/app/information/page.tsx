import { FooterMark } from "@/components/FooterMark";
import { Reveal } from "@/components/Reveal";

export default function InformationPage() {
  return (
    <section className="editorial-stack">
      <Reveal>
        <section className="section-block section-block--tight">
          <p className="kicker">Information</p>
          <h1 className="page-headline">um instante de presenca.</h1>
          <p className="hero-note">manifesto curto. sem linguagem de plataforma.</p>
        </section>
      </Reveal>

      <Reveal delay={120}>
        <section className="information-layout">
          <pre className="manifesto">
{`a cidade nao percebeu.
mas algo aconteceu.
voce sentiu.
o registro ficou.
o calor ainda passa.
e isso basta.`}
          </pre>

          <section className="info-contact">
            <h2>ficha tecnica</h2>
            <dl className="info-list">
              <div className="info-list__item">
                <dt>contato</dt>
                <dd>
                  <a href="mailto:subita@vault.local">subita@vault.local</a>
                </dd>
              </div>
              <div className="info-list__item">
                <dt>links</dt>
                <dd>
                  <a href="https://www.youtube.com" target="_blank" rel="noreferrer">
                    youtube
                  </a>
                  <a href="https://vimeo.com" target="_blank" rel="noreferrer">
                    vimeo
                  </a>
                </dd>
              </div>
              <div className="info-list__item">
                <dt>socials</dt>
                <dd>@subita</dd>
              </div>
              <div className="info-list__item">
                <dt>assinatura</dt>
                <dd>domingo 2h40</dd>
              </div>
            </dl>
          </section>
        </section>
      </Reveal>
      <FooterMark />
    </section>
  );
}
