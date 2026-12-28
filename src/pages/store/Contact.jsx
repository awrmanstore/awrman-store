import { useState } from "react";
import {
  FaEnvelope,
  FaPhone,
  FaMapMarkerAlt,
  FaPaperPlane,
  FaWhatsapp,
} from "react-icons/fa";

import StoreHeader from "../../components/storefront/StoreHeader";
import StoreFooter from "../../components/storefront/StoreFooter";

function Contact() {
  const [form, setForm] = useState({
    name: "",
    email: "",
    subject: "",
    message: "",
  });

  const handleChange = (event) => {
    setForm({
      ...form,
      [event.target.name]: event.target.value,
    });
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    alert("سيتم تفعيل إرسال الرسائل قريبًا.");
  };

  return (
    <div dir="rtl" className="min-h-screen bg-[#F5F0E7] text-[#263329]">
      <StoreHeader />

      <main>
        <section className="bg-[#10251C] px-5 py-20 text-center text-white">
          <span className="text-xs font-semibold tracking-[0.3em] text-[#D7BC82]">
            GET IN TOUCH
          </span>
          <h1 className="mt-4 font-[Amiri] text-5xl font-bold">تواصل معنا</h1>
          <p className="mx-auto mt-5 max-w-xl text-sm leading-8 text-[#EDE5D8]/75">
            يسعدنا استقبال استفساراتك وملاحظاتك. نحن هنا لمساعدتك.
          </p>
        </section>

        <section className="mx-auto grid max-w-7xl gap-10 px-5 py-16 lg:grid-cols-[0.8fr_1.2fr] lg:px-8">
          {/* Contact Information */}
          <div>
            <span className="text-xs font-semibold tracking-[0.3em] text-[#A98A49]">
              CONTACT INFORMATION
            </span>

            <h2 className="mt-4 font-[Amiri] text-3xl font-bold text-[#10251C]">
              نحن هنا للاستماع إليك
            </h2>

            <p className="mt-5 text-sm leading-8 text-[#777D73]">
              سواء كان لديك سؤال عن أحد المنتجات أو تحتاج إلى مساعدة بخصوص طلبك،
              يمكنك التواصل معنا عبر وسائل الاتصال المتاحة.
            </p>

            <div className="mt-9 space-y-5">
              <div className="flex items-center gap-4 border border-[#C5A45E]/20 bg-white p-5">
                <span className="flex h-12 w-12 items-center justify-center bg-[#F5F0E7] text-xl text-[#A98A49]">
                  <FaEnvelope />
                </span>
                <div>
                  <h3 className="font-semibold text-[#10251C]">
                    البريد الإلكتروني
                  </h3>
                  <p className="mt-1 text-sm text-[#777D73]">info@awrman.com</p>
                </div>
              </div>

              <div className="flex items-center gap-4 border border-[#C5A45E]/20 bg-white p-5">
                <span className="flex h-12 w-12 items-center justify-center bg-[#F5F0E7] text-xl text-[#A98A49]">
                  <FaPhone />
                </span>
                <div>
                  <h3 className="font-semibold text-[#10251C]">الهاتف</h3>
                  <p className="mt-1 text-sm text-[#777D73]">
                    سيتم إضافة رقم التواصل لاحقًا
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-4 border border-[#C5A45E]/20 bg-white p-5">
                <span className="flex h-12 w-12 items-center justify-center bg-[#F5F0E7] text-xl text-[#A98A49]">
                  <FaMapMarkerAlt />
                </span>
                <div>
                  <h3 className="font-semibold text-[#10251C]">موقعنا</h3>
                  <p className="mt-1 text-sm text-[#777D73]">
                    متجر اورمان الإلكتروني
                  </p>
                </div>
              </div>
            </div>

            <div className="mt-7 flex items-center gap-3 bg-[#10251C] p-5 text-[#D7BC82]">
              <FaWhatsapp className="text-2xl" />
              <span className="text-sm">
                سيتم تفعيل التواصل عبر واتساب قريبًا.
              </span>
            </div>
          </div>

          {/* Contact Form */}
          <div className="border border-[#C5A45E]/25 bg-white p-6 md:p-10">
            <h2 className="font-[Amiri] text-3xl font-bold text-[#10251C]">
              أرسل لنا رسالة
            </h2>

            <p className="mt-3 text-sm text-[#777D73]">
              املأ النموذج التالي وسنتواصل معك.
            </p>

            <form onSubmit={handleSubmit} className="mt-8 space-y-5">
              <div className="grid gap-5 md:grid-cols-2">
                <div>
                  <label className="mb-2 block text-sm font-semibold">
                    الاسم
                  </label>
                  <input
                    required
                    name="name"
                    value={form.name}
                    onChange={handleChange}
                    placeholder="اسمك الكامل"
                    className="w-full border border-[#E5DED2] bg-[#FBF9F5] px-4 py-3 outline-none focus:border-[#A98A49]"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-semibold">
                    البريد الإلكتروني
                  </label>
                  <input
                    required
                    type="email"
                    name="email"
                    value={form.email}
                    onChange={handleChange}
                    placeholder="example@email.com"
                    className="w-full border border-[#E5DED2] bg-[#FBF9F5] px-4 py-3 outline-none focus:border-[#A98A49]"
                  />
                </div>
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold">
                  موضوع الرسالة
                </label>
                <input
                  required
                  name="subject"
                  value={form.subject}
                  onChange={handleChange}
                  placeholder="موضوع رسالتك"
                  className="w-full border border-[#E5DED2] bg-[#FBF9F5] px-4 py-3 outline-none focus:border-[#A98A49]"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold">
                  الرسالة
                </label>
                <textarea
                  required
                  rows="6"
                  name="message"
                  value={form.message}
                  onChange={handleChange}
                  placeholder="اكتب رسالتك هنا..."
                  className="w-full resize-none border border-[#E5DED2] bg-[#FBF9F5] px-4 py-3 outline-none focus:border-[#A98A49]"
                />
              </div>

              <button
                type="submit"
                className="flex w-full items-center justify-center gap-3 bg-[#10251C] px-6 py-4 font-semibold text-white transition hover:bg-[#1B382A]"
              >
                إرسال الرسالة
                <FaPaperPlane />
              </button>

              <p className="text-center text-xs text-[#99968D]">
                إرسال الرسائل سيتم تفعيله عند تجهيز نظام التواصل.
              </p>
            </form>
          </div>
        </section>
      </main>

      <StoreFooter />
    </div>
  );
}

export default Contact;
