import {
  FaTruck,
  FaMapMarkerAlt,
  FaClock,
  FaBoxOpen,
  FaGlobe,
} from "react-icons/fa";

import StoreHeader from "../../components/storefront/StoreHeader";
import StoreFooter from "../../components/storefront/StoreFooter";

const sections = [
  {
    icon: <FaGlobe />,
    title: "مناطق التوصيل",
    content:
      "يتم توفير التوصيل إلى المناطق والدول التي يدعمها المتجر وشركات الشحن المتاحة. يمكنك اختيار الدولة والمدينة أثناء إتمام الطلب.",
  },
  {
    icon: <FaClock />,
    title: "مدة التوصيل",
    content:
      "تختلف مدة التوصيل حسب موقع العميل وشركة الشحن والظروف التشغيلية. يتم توضيح المدة المتوقعة عند توفرها.",
  },
  {
    icon: <FaMapMarkerAlt />,
    title: "عنوان الاستلام",
    content:
      "يرجى إدخال رقم هاتف صحيح وعنوان تفصيلي يتضمن الدولة والمدينة والحي والعنوان المختصر، مع إضافة ملاحظات تساعد مندوب التوصيل عند الحاجة.",
  },
  {
    icon: <FaBoxOpen />,
    title: "تجهيز الطلب",
    content:
      "تتم مراجعة الطلب وتجهيزه قبل تسليمه لشركة الشحن. قد يتطلب التجهيز وقتًا إضافيًا في بعض الحالات، وسيتم التواصل مع العميل عند الحاجة.",
  },
];

function ShippingPolicy() {
  return (
    <div dir="rtl" className="min-h-screen bg-[#F5F0E7] text-[#263329]">
      <StoreHeader />

      <main>
        <section className="bg-[#10251C] px-5 py-20 text-center text-white">
          <span className="text-xs font-semibold tracking-[0.3em] text-[#D7BC82]">
            SHIPPING POLICY
          </span>

          <div className="mt-5 flex justify-center">
            <FaTruck className="text-4xl text-[#C5A45E]" />
          </div>

          <h1 className="mt-5 font-[Amiri] text-5xl font-bold">
            سياسة الشحن والتوصيل
          </h1>

          <p className="mx-auto mt-5 max-w-2xl text-sm leading-8 text-[#EDE5D8]/75">
            نحرص على وصول طلباتك بعناية، ونسعى لتوفير تجربة توصيل واضحة ومريحة.
          </p>
        </section>

        <section className="mx-auto max-w-4xl px-5 py-16">
          <div className="border border-[#C5A45E]/25 bg-white p-6 md:p-10">
            <p className="text-sm leading-9 text-[#777D73]">
              توضح هذه السياسة المبادئ العامة المتعلقة بتجهيز الطلبات وشحنها
              وتسليمها. تختلف التفاصيل الفعلية حسب الدولة والمنطقة وشركات الشحن
              المتاحة في المتجر.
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
                رسوم الشحن
              </h2>

              <p className="mt-4 text-sm leading-9 text-[#777D73]">
                يتم احتساب رسوم الشحن وفق الدولة والمنطقة وطريقة الشحن المختارة،
                وتظهر الرسوم ضمن ملخص الطلب قبل تأكيد الشراء.
              </p>
            </article>

            <div className="my-8 border-t border-[#EDE5D8]" />

            <article>
              <h2 className="font-[Amiri] text-2xl font-bold text-[#10251C]">
                تأخر التوصيل
              </h2>

              <p className="mt-4 text-sm leading-9 text-[#777D73]">
                قد تحدث بعض التأخيرات بسبب ظروف الشحن أو الأحوال الجوية أو
                الإجراءات التشغيلية الخارجة عن نطاق المتجر. يمكن التواصل مع خدمة
                العملاء للاستفسار عن حالة الطلب.
              </p>
            </article>

            <div className="mt-10 bg-[#FBF9F5] p-5">
              <h2 className="font-[Amiri] text-xl font-bold text-[#10251C]">
                تحتاج إلى مساعدة بشأن شحنتك؟
              </h2>

              <p className="mt-2 text-sm text-[#777D73]">
                راسلنا عبر البريد الإلكتروني:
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

export default ShippingPolicy;
