"use client";

import { Link } from "@/i18n/routing";
import { Button } from "@/components/ui/button";
import { Header } from "@/components/shared/Header";
import { ScrollAnimation } from "@/components/ui/animated/ScrollAnimation";
import { motion } from "framer-motion";
import {
  Heart,
  Camera,
  Sparkles,
  Share2,
  Layout,
  Palette,
  ArrowRight,
} from "lucide-react";

export default function HomePage() {
  return (
    <div className="flex min-h-screen flex-col bg-base-100 selection:bg-rose-500/20 relative z-10">
      <Header />

      {/* Hero */}
      <section className="relative min-h-screen flex items-center justify-center px-4 overflow-hidden pt-16">
        {/* Background gradient */}
        <div className="absolute inset-0 bg-gradient-to-br from-rose-50 via-amber-50/30 to-base-100 dark:from-rose-950/20 dark:via-amber-950/10 dark:to-base-100" />
        <div className="absolute top-20 left-1/4 w-72 h-72 bg-rose-200/30 dark:bg-rose-500/10 rounded-full blur-3xl" />
        <div className="absolute bottom-20 right-1/4 w-96 h-96 bg-amber-200/20 dark:bg-amber-500/10 rounded-full blur-3xl" />

        <div className="relative z-10 text-center max-w-4xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-rose-100/80 dark:bg-rose-500/10 text-rose-600 dark:text-rose-400 text-sm font-medium mb-8">
              <Heart className="h-4 w-4 fill-current" />
              <span>소중한 순간을 영원히</span>
            </div>
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2, duration: 0.7 }}
            className="text-4xl md:text-6xl lg:text-7xl font-bold tracking-tight mb-6"
          >
            <span className="text-base-content">우리의 추억을</span>
            <br />
            <span className="bg-gradient-to-r from-rose-500 to-amber-500 bg-clip-text text-transparent">
              감동적인 모먼츠
            </span>
            <span className="text-base-content">로</span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4, duration: 0.6 }}
            className="text-lg md:text-xl text-base-content/60 max-w-2xl mx-auto mb-10 leading-relaxed"
          >
            사진과 텍스트를 넣으면, 감성적인 프레젠테이션 페이지가 완성돼요.
            <br className="hidden md:block" />
            기념일, 프로포즈, 생일 — 특별한 순간을 URL 하나로 전달하세요.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6, duration: 0.5 }}
            className="flex flex-col sm:flex-row items-center justify-center gap-4"
          >
            <Button
              size="lg"
              asChild
              className="h-14 px-8 text-lg rounded-full bg-gradient-to-r from-rose-500 to-amber-500 text-white border-none hover:brightness-110 shadow-lg shadow-rose-500/25"
            >
              <Link href="/create">
                모먼츠 만들기
                <ArrowRight className="ml-2 h-5 w-5" />
              </Link>
            </Button>
            <Button
              size="lg"
              variant="outline"
              asChild
              className="h-14 px-8 text-lg rounded-full"
            >
              <Link href="/templates">템플릿 둘러보기</Link>
            </Button>
          </motion.div>
        </div>
      </section>

      {/* How it works */}
      <section className="py-24 bg-base-200/50">
        <div className="container mx-auto px-4 max-w-5xl">
          <ScrollAnimation animation="slide-up">
            <div className="text-center mb-16">
              <h2 className="text-3xl md:text-4xl font-bold mb-4">
                3단계로 완성하는 감동
              </h2>
              <p className="text-base-content/60 text-lg">
                복잡한 건 없어요. 몇 분이면 충분해요.
              </p>
            </div>
          </ScrollAnimation>

          <div className="grid md:grid-cols-3 gap-8">
            {[
              {
                step: "01",
                icon: Layout,
                title: "템플릿 선택",
                desc: "기념일, 프로포즈, 생일 등 상황에 맞는 템플릿을 골라요",
                gradient: "from-violet-500 to-purple-600",
              },
              {
                step: "02",
                icon: Camera,
                title: "사진 & 텍스트 편집",
                desc: "블록 단위로 사진을 올리고, 마음을 담은 텍스트를 써요",
                gradient: "from-rose-500 to-pink-600",
              },
              {
                step: "03",
                icon: Share2,
                title: "공유",
                desc: "게시 버튼 한 번이면 공유 가능한 URL이 생겨요",
                gradient: "from-amber-500 to-orange-500",
              },
            ].map((item, i) => (
              <ScrollAnimation key={i} animation="slide-up" delay={i * 0.15}>
                <div className="relative bg-base-100 rounded-2xl p-8 border border-base-300 hover:shadow-xl transition-all duration-300 hover:-translate-y-1 text-center">
                  <div className="text-6xl font-black text-base-content/5 absolute top-4 right-6">
                    {item.step}
                  </div>
                  <div
                    className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${item.gradient} flex items-center justify-center text-white mx-auto mb-5`}
                  >
                    <item.icon className="h-7 w-7" />
                  </div>
                  <h3 className="text-xl font-bold mb-2">{item.title}</h3>
                  <p className="text-base-content/60">{item.desc}</p>
                </div>
              </ScrollAnimation>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-24 bg-base-100">
        <div className="container mx-auto px-4 max-w-5xl">
          <ScrollAnimation animation="slide-up">
            <div className="text-center mb-16">
              <h2 className="text-3xl md:text-4xl font-bold mb-4">
                당신의 이야기를 빛나게 하는 기능들
              </h2>
            </div>
          </ScrollAnimation>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {[
              {
                icon: "📸",
                title: "폴라로이드",
                desc: "빈티지 감성의 사진 카드",
              },
              {
                icon: "💬",
                title: "메신저",
                desc: "실제 대화처럼 보이는 채팅 블록",
              },
              {
                icon: "🖼️",
                title: "갤러리",
                desc: "여러 장의 사진을 한눈에",
              },
              {
                icon: "📖",
                title: "챕터",
                desc: "모먼츠를 나누는 구분선",
              },
              {
                icon: "✉️",
                title: "메시지",
                desc: "진심을 담은 텍스트",
              },
              {
                icon: "🎬",
                title: "엔딩",
                desc: "감동적인 마지막 장면",
              },
            ].map((item, i) => (
              <ScrollAnimation key={i} animation="slide-up" delay={i * 0.1}>
                <div className="flex items-start gap-4 p-5 rounded-xl hover:bg-base-200 transition-colors">
                  <span className="text-3xl">{item.icon}</span>
                  <div>
                    <h3 className="font-semibold mb-1">{item.title}</h3>
                    <p className="text-sm text-base-content/60">{item.desc}</p>
                  </div>
                </div>
              </ScrollAnimation>
            ))}
          </div>
        </div>
      </section>

      {/* Use cases */}
      <section className="py-24 bg-base-200/50">
        <div className="container mx-auto px-4 max-w-5xl">
          <ScrollAnimation animation="slide-up">
            <div className="text-center mb-16">
              <h2 className="text-3xl md:text-4xl font-bold mb-4">
                이런 순간에 딱이에요
              </h2>
            </div>
          </ScrollAnimation>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              { emoji: "💍", label: "프로포즈" },
              { emoji: "🎂", label: "생일 축하" },
              { emoji: "💑", label: "기념일" },
              { emoji: "🙏", label: "감사 인사" },
            ].map((item, i) => (
              <ScrollAnimation key={i} animation="slide-up" delay={i * 0.1}>
                <div className="bg-base-100 rounded-2xl p-8 text-center border border-base-300 hover:shadow-lg transition-all hover:-translate-y-1">
                  <span className="text-5xl block mb-4">{item.emoji}</span>
                  <p className="font-semibold text-lg">{item.label}</p>
                </div>
              </ScrollAnimation>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-24 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-rose-500 to-amber-500" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_80%_50%_at_50%_-20%,rgba(255,255,255,0.2),transparent)]" />

        <div className="container mx-auto px-4 text-center max-w-3xl relative z-10">
          <ScrollAnimation animation="slide-up">
            <Sparkles className="h-10 w-10 text-white/80 mx-auto mb-6" />
            <h2 className="text-4xl md:text-5xl font-bold mb-6 text-white">
              지금, 당신의 이야기를 시작하세요
            </h2>
            <p className="text-xl text-white/80 mb-10">
              소중한 사람에게 전할 감동을 만들어보세요.
            </p>
            <Button
              size="lg"
              asChild
              className="h-16 px-12 text-lg rounded-full bg-white text-rose-600 hover:bg-white/90 font-bold shadow-2xl"
            >
              <Link href="/create">
                무료로 시작하기
                <ArrowRight className="ml-2 h-5 w-5" />
              </Link>
            </Button>
          </ScrollAnimation>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-12 bg-base-100 border-t border-base-300">
        <div className="container mx-auto px-4">
          <div className="flex flex-col md:flex-row justify-between items-center gap-4">
            <div className="flex items-center gap-2">
              <div className="w-6 h-6 rounded-md bg-gradient-to-tr from-rose-500 to-amber-400 flex items-center justify-center text-white font-bold text-xs">
                M
              </div>
              <span className="font-bold text-base-content">Our Moments</span>
            </div>
            <div className="flex gap-6 text-sm text-base-content/50">
              <Link href="/terms" className="hover:text-base-content transition-colors">
                이용약관
              </Link>
              <Link href="/privacy" className="hover:text-base-content transition-colors">
                개인정보처리방침
              </Link>
              <Link href="/support" className="hover:text-base-content transition-colors">
                고객지원
              </Link>
            </div>
            <p className="text-sm text-base-content/40">
              © {new Date().getFullYear()} Our Moments
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
