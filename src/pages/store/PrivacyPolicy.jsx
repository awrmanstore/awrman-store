import { FaShieldAlt, FaLock, FaUserShield } from "react-icons/fa";

import StoreHeader from "../../components/storefront/StoreHeader";
import StoreFooter from "../../components/storefront/StoreFooter";

const sections = [
  {
    icon: <FaUserShield />,
    title: "المعلومات التي نجمعها",
    content:
      "قد نجمع المعلومات التي تقدمها عند استخدام المتجر، مثل الاسم ورقم الهاتف وعنوان التوصيل وتفاصيل الطلب، وذلك بالقدر اللازم لتقديم خدماتنا.",
  },
  {
    icon: <FaLock />,
    title: "كيف نستخدم معلوماتك؟",
    content:
      "نستخدم المعلومات لمعالجة الطلبات وتجهيزها وتوصيلها، والتواصل معك بشأن طلباتك، وتحسين تجربة التسوق والخدمات المقدمة.",
  },
  {
    icon: <FaShieldAlt />,
    title: "حماية المعلومات",
    content:
      "نسعى إلى حماية المعلومات التي تقدمها باستخدام تدابير مناسبة، والحد من الوصول إليها إلا عند الحاجة لأغراض تشغيل المتجر وتقديم الخدمة.",
  },
];

function PrivacyPolicy() {
  return (
    <div dir="rtl" className="min-h-screen bg-[#F5F0E7] text-[#263329]">
      <StoreHeader />

      <main>
        <section className="bg-[#10251C] px-5 py-20 text-center text-white">
          <span className="text-xs font-semibold tracking-[0.3em] text-[#D7BC82]">
            PRIVACY POLICY
          </span>

          <div className="mt-5 flex justify-center">
            <FaShieldAlt className="text-4xl text-[#C5A45E]" />
          </div>

          <h1 className="mt-5 font-[Amiri] text-5xl font-bold">
            سياسة الخصوصية
          </h1>

          <p className="mx-auto mt-5 max-w-2xl text-sm leading-8 text-[#EDE5D8]/75">
            خصوصيتك مهمة بالنسبة لنا. توضح هذه الصفحة كيفية التعامل مع المعلومات
            عند استخدام متجر اورمان.
          </p>
        </section>

        <section className="mx-auto max-w-4xl px-5 py-16">
          <div className="border border-[#C5A45E]/25 bg-white p-6 md:p-10">
            <p className="text-sm leading-9 text-[#777D73]">
              توضح سياسة الخصوصية هذه المبادئ العامة المتعلقة بجمع المعلومات
              واستخدامها وحمايتها عند تصفح متجر اورمان أو إجراء عملية شراء من
              خلاله. ينبغي مراجعة هذه السياسة وتحديثها بما يتوافق مع الأنظمة
              المعمول بها وطريقة تشغيل المتجر الفعلية قبل إطلاقه للجمهور.
            </p>

            <div className="my-8 border-t border-[#EDE5D8]" />

            <div className="space-y-10">
              {sections.map((section, index) => (
                <article key={section.title}>
                  <div className="flex items-center gap-4">
                    <span className="flex h-12 w-12 shrink-0 items-center justify-center bg-[#F5F0E7] text-xl text-[#A98A49]">
                      {section.icon}
                    </span>

                    <div>
                      <span className="text-xs tracking-widest text-[#A98A49]">
                        0{index + 1}
                      </span>

                      <h2 className="font-[Amiri] text-2xl font-bold text-[#10251C]">
                        {section.title}
                      </h2>
                    </div>
                  </div>

                  <p className="mt-4 text-sm leading-9 text-[#777D73]">
                    {section.content}
                  </p>
                </article>
              ))}
            </div>

            <div className="my-8 border-t border-[#EDE5D8]" />

            <div>
              <h2 className="font-[Amiri] text-2xl font-bold text-[#10251C]">
                مشاركة المعلومات مع أطراف أخرى
              </h2>

              <p className="mt-4 text-sm leading-9 text-[#777D73]">
                قد تتم مشاركة المعلومات الضرورية مع الجهات التي تساعد في تشغيل
                المتجر وتنفيذ الطلبات، مثل شركات الشحن ومزودي الخدمات التقنية،
                وذلك بالقدر اللازم لتقديم الخدمة.
              </p>
            </div>

            <div className="my-8 border-t border-[#EDE5D8]" />

            <div>
              <h2 className="font-[Amiri] text-2xl font-bold text-[#10251C]">
                التعديلات على السياسة
              </h2>

              <p className="mt-4 text-sm leading-9 text-[#777D73]">
                قد يتم تحديث سياسة الخصوصية عند الحاجة. سيتم نشر النسخة المحدثة
                في هذه الصفحة مع توضيح تاريخ آخر تحديث.
              </p>
            </div>

            <div className="mt-10 bg-[#FBF9F5] p-5">
              <h2 className="font-[Amiri] text-xl font-bold text-[#10251C]">
                للاستفسارات المتعلقة بالخصوصية
              </h2>

              <p className="mt-2 text-sm text-[#777D73]">
                يمكنك التواصل معنا عبر البريد الإلكتروني:
              </p>

              <p className="mt-2 text-sm font-semibold text-[#A98A49]">
                info@awrman.com
              </p>
            </div>
          </div>
        </section>
      </main>

      <StoreFooter />
    </div>
  );
}

export default PrivacyPolicy;
