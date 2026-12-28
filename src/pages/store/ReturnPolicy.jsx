import {
  FaExchangeAlt,
  FaUndo,
  FaBoxOpen,
  FaClipboardCheck,
  FaHeadset,
} from "react-icons/fa";

import StoreHeader from "../../components/storefront/StoreHeader";
import StoreFooter from "../../components/storefront/StoreFooter";

const sections = [
  {
    icon: <FaClipboardCheck />,
    title: "شروط قبول الطلب",
    content:
      "تتم مراجعة كل طلب استبدال أو استرجاع وفق حالة المنتج وسبب الطلب والسياسة المعتمدة والأنظمة المعمول بها. يرجى الاحتفاظ بتفاصيل الطلب لتسهيل المراجعة.",
  },
  {
    icon: <FaBoxOpen />,
    title: "حالة المنتج",
    content:
      "يجب توضيح حالة المنتج عند تقديم الطلب. وبالنسبة للمنتجات الغذائية أو الطبيعية، قد تنطبق عليها اشتراطات خاصة تتعلق بسلامة المنتج وطبيعته.",
  },
  {
    icon: <FaUndo />,
    title: "طريقة تقديم الطلب",
    content:
      "يمكنك التواصل مع خدمة العملاء وتزويدهم برقم الطلب وسبب طلب الاستبدال أو الاسترجاع، وسيتم إرشادك إلى الإجراءات المناسبة.",
  },
  {
    icon: <FaHeadset />,
    title: "مراجعة الطلب",
    content:
      "تتم مراجعة الطلب والتواصل مع العميل لتوضيح النتيجة والخطوات التالية، بما يتوافق مع السياسة والأنظمة المعمول بها.",
  },
];

function ReturnPolicy() {
  return (
    <div dir="rtl" className="min-h-screen bg-[#F5F0E7] text-[#263329]">
      <StoreHeader />

      <main>
        <section className="bg-[#10251C] px-5 py-20 text-center text-white">
          <span className="text-xs font-semibold tracking-[0.3em] text-[#D7BC82]">
            RETURNS & EXCHANGES
          </span>

          <div className="mt-5 flex justify-center">
            <FaExchangeAlt className="text-4xl text-[#C5A45E]" />
          </div>

          <h1 className="mt-5 font-[Amiri] text-5xl font-bold">
            سياسة الاستبدال والاسترجاع
          </h1>

          <p className="mx-auto mt-5 max-w-2xl text-sm leading-8 text-[#EDE5D8]/75">
            نحرص على وضوح الإجراءات ومساعدتك عند وجود أي مشكلة في طلبك.
          </p>
        </section>

        <section className="mx-auto max-w-4xl px-5 py-16">
          <div className="border border-[#C5A45E]/25 bg-white p-6 md:p-10">
            <p className="text-sm leading-9 text-[#777D73]">
              توضح هذه الصفحة الإجراءات العامة لطلبات الاستبدال والاسترجاع في
              متجر اورمان. يجب اعتماد الشروط النهائية بما يتوافق مع طبيعة
              المنتجات والأنظمة المعمول بها قبل نشر السياسة رسميًا.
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
                المنتجات التي تتطلب عناية خاصة
              </h2>

              <p className="mt-4 text-sm leading-9 text-[#777D73]">
                قد تخضع المنتجات الغذائية ومنتجات النحل والمنتجات الطبيعية لشروط
                خاصة بحسب طبيعتها وسلامتها. لا تؤثر هذه الشروط على أي حقوق
                يقررها القانون للعميل.
              </p>
            </article>

            <div className="my-8 border-t border-[#EDE5D8]" />

            <article>
              <h2 className="font-[Amiri] text-2xl font-bold text-[#10251C]">
                المنتجات التالفة أو غير المطابقة
              </h2>

              <p className="mt-4 text-sm leading-9 text-[#777D73]">
                إذا وصل إليك منتج تالف أو مختلف عما طلبته، يرجى التواصل معنا
                وتوضيح المشكلة حتى نتمكن من مراجعتها ومعالجتها وفق الإجراءات
                المعتمدة.
              </p>
            </article>

            <div className="mt-10 bg-[#FBF9F5] p-5">
              <h2 className="font-[Amiri] text-xl font-bold text-[#10251C]">
                طلب مساعدة
              </h2>

              <p className="mt-2 text-sm text-[#777D73]">
                للتواصل بشأن الاستبدال أو الاسترجاع:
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

export default ReturnPolicy;
