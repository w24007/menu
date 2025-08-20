"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import styles from "./page.module.css";

const MENU_API_URL = "https://de9ysow3dp.microcms.io/api/v1/menu";

type MenuItem = {
  id: string;
  name: string;
  price: number;
  comment?: string;
  image?: { url: string; width: number; height: number };
};

type CartItem = MenuItem & { qty: number };

export default function ConfirmPage({ params }: { params: { id: string } }) {
  const router = useRouter();
  const [item, setItem] = useState<MenuItem | null>(null);
  const [quantity, setQuantity] = useState(1);
  const [cartQty, setCartQty] = useState(0); // 🆕 購物車中已經有幾個

  // 單品取得
  useEffect(() => {
    fetch(`${MENU_API_URL}/${params.id}`, {
      headers: { "X-API-KEY": process.env.NEXT_PUBLIC_MICROCMS_API_KEY! },
    })
      .then((res) => res.json())
      .then((data) => {
        setItem(data);
        // 取得購物車內數量
        const saved = localStorage.getItem("cart");
        const cart: CartItem[] = saved ? JSON.parse(saved) : [];
        const existing = cart.find((c) => c.id === data.id);
        setCartQty(existing ? existing.qty : 0);
      })
      .catch(() => router.push("/error"));
  }, [params.id, router]);

  if (!item) return <p className={styles.loading}>読み込み中…</p>;

  // 加入購物車
  const addToCart = () => {
    const saved = localStorage.getItem("cart");
    const cart: CartItem[] = saved ? JSON.parse(saved) : [];

    const existing = cart.find((c) => c.id === item.id);
    if (existing) {
      existing.qty += quantity;
    } else {
      cart.push({ ...item, qty: quantity });
    }

    localStorage.setItem("cart", JSON.stringify(cart));
    setCartQty(existing ? existing.qty : quantity); // 🆕 更新顯示
    router.push("/");
  };

  // 從購物車刪除
  const removeFromCart = (id: string) => {
    const saved = localStorage.getItem("cart");
    const cart: CartItem[] = saved ? JSON.parse(saved) : [];

    const updated = cart.filter((c) => c.id !== id);

    localStorage.setItem("cart", JSON.stringify(updated));
    setCartQty(0); // 🆕 清空顯示
    router.push("/");
  };

  return (
    <div className={styles.container}>
      <h1 className={styles.title}>注文確認</h1>

      {item.image && (
        <Image
          src={item.image.url}
          alt={item.name}
          width={item.image.width}
          height={item.image.height}
          className={styles.image}
        />
      )}

      <p className={styles.name}>{item.name}</p>
      <p className={styles.price}>{item.price}円</p>
      {item.comment && <p className={styles.comment}>{item.comment}</p>}

      {/* 🆕 顯示購物車內已有數量 */}
      {cartQty > 0 && (
        <p className={styles.incart}>現在カートに {cartQty} 個入っています</p>
      )}

      <div className={styles.counter}>
        <button
          className={styles.button}
          onClick={() => setQuantity((q) => Math.max(1, q - 1))}
        >
          ー
        </button>
        <span className={styles.qty}>{quantity}</span>
        <button
          className={styles.button}
          onClick={() => setQuantity((q) => q + 1)}
        >
          ＋
        </button>
      </div>

      <div className={styles.actions}>
        <button className={styles.cancel} onClick={() => router.back()}>
          キャンセル
        </button>
        <button
          className={styles.remove}
          onClick={() => removeFromCart(item.id)}
        >
          追加取消
        </button>
        <button className={styles.confirm} onClick={addToCart}>
          カートに追加
        </button>
      </div>
    </div>
  );
}
