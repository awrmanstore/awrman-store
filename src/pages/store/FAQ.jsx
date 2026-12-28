import { useState } from "react";
import { FaPlus, FaMinus, FaQuestionCircle } from "react-icons/fa";

import StoreHeader from "../../components/storefront/StoreHeader";
import StoreFooter from "../../components/storefront/StoreFooter";

const questions = [
  {
    question: "كيف يمكنني الطلب من متجر اورمان؟",
    answer:
      "يمكنك تصفح المنتجات واختيار ما يناسبك، ثم إضافتها إلى السلة والانتقال إلى صفحة إتمام الطلب لإدخال بيانات التوصيل.",
  },
  {
    question: "ما طرق الدفع المتاحة؟",
    answer:
      "طريقة الدفع المعروضة حاليًا هي الدفع عند الاستلام، وسيتم الإعلان عن أي طرق إضافية عند تفعيلها.",
  },
  {
    question: "كم تستغرق مدة التوصيل؟",
    answer:
      "تختلف مدة التوصيل حسب موقع العميل وشركة الشحن، وسيتم توضيح التفاصيل عند تجهيز الطلب.",
  },
  {
    question: "هل يمكنني تعديل طلبي بعد تأكيده؟",
    answer:
      "يرجى التواصل مع خدمة العملاء في أقرب وقت بعد تأكيد الطلب، وسنعمل على مساعدتك حسب حالة الطلب.",
  },
  {
    question: "كيف يمكنني التواصل مع المتجر؟",
    answer:
      "يمكنك استخدام صفحة اتصل بنا وإرسال استفسارك، وسيتم تفعيل قنوات التواصل المباشر لاحقًا.",
  },
  {
    question: "هل المنتجات المعروضة طبيعية؟",
    answer:
      "نحرص على اختيار منتجات تتناسب مع توجه اورمان نحو المنتجات الطبيعية، وستجد وصف وتفاصيل كل منتج في صفحة المنتج.",
  },
  {
    question: "هل يمكنني إلغاء الطلب؟",
    answer:
      "يمكنك التواصل مع خدمة العملاء لطلب الإلغاء، وتعتمد إمكانية ذلك على مرحلة تجهيز الطلب.",
  },
  {
    question: "كيف أعرف حالة طلبي؟",
    answer: "سيتم توفير متابعة الطلب وتفاصيل حالته بعد تفعيل نظام الطلبات.",
  },
];

function FAQ() {
  const [activeQuestion, setActiveQuestion] = useState(0);

  const toggleQuestion = (index) => {
    setActiveQuestion((current) => (current === index ? null : index));
  };

  return (
    <div dir="rtl" className="min-h-screen bg-[#F5F0E7] text-[#263329]">
      <StoreHeader />

      <main>
        <section className="bg-[#10251C] px-5 py-20 text-center text-white">
          <span className="text-xs font-semibold tracking-[0.3em] text-[#D7BC82]">
            FREQUENTLY ASKED QUESTIONS
          </span>

          <div className="mt-5 flex justify-center">
            <FaQuestionCircle className="text-4xl text-[#C5A45E]" />
          </div>

          <h1 className="mt-5 font-[Amiri] text-5xl font-bold">
            الأسئلة الشائعة
          </h1>

          <p className="mx-auto mt-5 max-w-xl text-sm leading-8 text-[#EDE5D8]/75">
            جمعنا لك إجابات عن أكثر الأسئلة التي قد تساعدك أثناء التسوق من
            اورمان.
          </p>
        </section>

        <section className="mx-auto max-w-4xl px-5 py-20">
          <div className="mb-10 text-center">
            <span className="text-xs font-semibold tracking-[0.3em] text-[#A98A49]">
              HOW CAN WE HELP?
            </span>

            <h2 className="mt-3 font-[Amiri] text-3xl font-bold text-[#10251C]">
              إجابات تهمك
            </h2>
          </div>

          <div className="space-y-4">
            {questions.map((item, index) => {
              const isOpen = activeQuestion === index;

              return (
                <div
                  key={item.question}
                  className={`overflow-hidden border bg-white transition ${
                    isOpen
                      ? "border-[#C5A45E]/60 shadow-sm"
                      : "border-[#C5A45E]/20"
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => toggleQuestion(index)}
                    aria-expanded={isOpen}
                    className="flex w-full items-center justify-between gap-5 px-5 py-6 text-right md:px-7"
                  >
                    <span className="font-[Amiri] text-lg font-bold text-[#10251C]">
                      {item.question}
                    </span>

                    <span className="flex h-9 w-9 shrink-0 items-center justify-center bg-[#F5F0E7] text-sm text-[#A98A49]">
                      {isOpen ? <FaMinus /> : <FaPlus />}
                    </span>
                  </button>

                  {isOpen && (
                    <div className="border-t border-[#EDE5D8] px-5 py-5 md:px-7">
                      <p className="text-sm leading-8 text-[#777D73]">
                        {item.answer}
                      </p>
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          <div className="mt-12 bg-[#10251C] px-6 py-9 text-center text-white">
            <h3 className="font-[Amiri] text-2xl font-bold">
              لم تجد إجابة لسؤالك؟
            </h3>

            <p className="mt-3 text-sm text-[#EDE5D8]/70">
              يمكنك إرسال استفسارك إلينا عبر صفحة التواصل.
            </p>

            <a
              href="/contact"
              className="mt-6 inline-block border border-[#C5A45E] px-7 py-3 text-sm font-semibold text-[#D7BC82] transition hover:bg-[#C5A45E] hover:text-[#10251C]"
            >
              تواصل معنا
            </a>
          </div>
        </section>
      </main>

      <StoreFooter />
    </div>
  );
}

export default FAQ;
