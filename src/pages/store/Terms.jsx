import {
  FaFileContract,
  FaShoppingBag,
  FaTruck,
  FaCreditCard,
  FaExchangeAlt,
} from "react-icons/fa";

import StoreHeader from "../../components/storefront/StoreHeader";
import StoreFooter from "../../components/storefront/StoreFooter";

const sections = [
  {
    icon: <FaShoppingBag />,
    title: "استخدام المتجر",
    content:
      "يمكنك تصفح المنتجات واستخدام الخدمات المتاحة في المتجر لأغراض التسوق الشخصية والمشروعة. يجب تقديم معلومات صحيحة عند إنشاء الطلب.",
  },
  {
    icon: <FaCreditCard />,
    title: "الأسعار والدفع",
    content:
      "تُعرض أسعار المنتجات في صفحاتها، وقد تتغير الأسعار أو العروض من وقت لآخر. يتم توضيح طريقة الدفع المتاحة قبل تأكيد الطلب.",
  },
  {
    icon: <FaTruck />,
    title: "الطلبات والتوصيل",
    content:
      "تتم معالجة الطلبات وفق البيانات التي يقدمها العميل. تختلف رسوم ومدة التوصيل حسب الدولة والمدينة وشركة الشحن، وسيتم توضيح التفاصيل المتاحة قبل تأكيد الطلب.",
  },
  {
    icon: <FaExchangeAlt />,
    title: "الإلغاء والاستبدال والاسترجاع",
    content:
      "تخضع طلبات الإلغاء والاستبدال والاسترجاع للسياسة المعتمدة في المتجر والأنظمة المعمول بها. يجب التواصل مع خدمة العملاء لمعرفة الإجراءات والشروط المطبقة.",
  },
];

function Terms() {
  return (
    <div dir="rtl" className="min-h-screen bg-[#F5F0E7] text-[#263329]">
      <StoreHeader />

      <main>
        <section className="bg-[#10251C] px-5 py-20 text-center text-white">
          <span className="text-xs font-semibold tracking-[0.3em] text-[#D7BC82]">
            TERMS & CONDITIONS
          </span>

          <div className="mt-5 flex justify-center">
            <FaFileContract className="text-4xl text-[#C5A45E]" />
          </div>

          <h1 className="mt-5 font-[Amiri] text-5xl font-bold">
            الشروط والأحكام
          </h1>

          <p className="mx-auto mt-5 max-w-2xl text-sm leading-8 text-[#EDE5D8]/75">
            يرجى قراءة الشروط التالية قبل استخدام متجر اورمان أو إجراء طلب شراء.
          </p>
        </section>

        <section className="mx-auto max-w-4xl px-5 py-16">
          <div className="border border-[#C5A45E]/25 bg-white p-6 md:p-10">
            <p className="text-sm leading-9 text-[#777D73]">
              باستخدامك لمتجر اورمان، فإنك توافق على الالتزام بالشروط والأحكام
              الموضحة في هذه الصفحة، وذلك وفق الأنظمة المعمول بها. تمثل هذه
              الصفحة مسودة أولية يجب تخصيصها ومراجعتها قبل الإطلاق الرسمي
              للمتجر.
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

            <article>
              <h2 className="font-[Amiri] text-2xl font-bold text-[#10251C]">
                دقة المعلومات
              </h2>

              <p className="mt-4 text-sm leading-9 text-[#777D73]">
                يتحمل العميل مسؤولية التأكد من صحة بيانات التواصل وعنوان التوصيل
                المدخلة عند الطلب، لتجنب أي تأخير أو صعوبة في تسليم المنتجات.
              </p>
            </article>

            <div className="my-8 border-t border-[#EDE5D8]" />

            <article>
              <h2 className="font-[Amiri] text-2xl font-bold text-[#10251C]">
                التعديلات على الشروط
              </h2>

              <p className="mt-4 text-sm leading-9 text-[#777D73]">
                يحتفظ المتجر بحق تحديث هذه الشروط عند الحاجة، وتُنشر النسخة
                المحدثة في هذه الصفحة. ننصح بمراجعتها دوريًا.
              </p>
            </article>

            <div className="mt-10 bg-[#FBF9F5] p-5">
              <h2 className="font-[Amiri] text-xl font-bold text-[#10251C]">
                لديك استفسار؟
              </h2>

              <p className="mt-2 text-sm text-[#777D73]">
                يمكنك التواصل معنا عبر:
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

export default Terms;
