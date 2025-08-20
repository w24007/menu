"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import AgeModal from "./components/AgeModal";
import styles from "./page.module.css";

const MENU_API_URL = "https://gb1w6nzvy9.microcms.io/api/v1/menu";

type MenuItem = {
  id: string;
  name: string;
  price: number;
  comment?: string;
  image?: { url: string; width: number; height: number };
};

type CartItem = MenuItem & { qty: number };

export default function MenuPage() {
  const [menu, setMenu] = useState<MenuItem[]>([]);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [showModal, setShowModal] = useState(false);

  // 每次頁面進入都顯示年齡驗證 modal
  useEffect(() => {
    setShowModal(true);
  }, []);

  const handleConfirm = () => {
    setShowModal(false);
  };

  // 取得菜單
  useEffect(() => {
    fetch(MENU_API_URL, {
      headers: { "X-API-KEY": process.env.NEXT_PUBLIC_MICROCMS_API_KEY || "" },
    })
      .then((res) => res.json())
      .then((data) => setMenu(data.contents));
  }, []);

  // 購物車操作
  const addToCart = (item: MenuItem) => {
    const existing = cart.find((c) => c.id === item.id);
    let updated: CartItem[];
    if (existing) {
      updated = cart.map((c) =>
        c.id === item.id ? { ...c, qty: c.qty + 1 } : c
      );
    } else {
      updated = [...cart, { ...item, qty: 1 }];
    }
    setCart(updated);
  };

  const increaseQty = (id: string) => {
    const updated = cart.map((c) =>
      c.id === id ? { ...c, qty: c.qty + 1 } : c
    );
    setCart(updated);
  };

  const decreaseQty = (id: string) => {
    const updated = cart.map((c) =>
      c.id === id ? { ...c, qty: Math.max(1, c.qty - 1) } : c
    );
    setCart(updated);
  };

  const removeFromCart = (id: string) => {
    const updated = cart.filter((c) => c.id !== id);
    setCart(updated);
  };

  const clearCart = () => {
    setCart([]);
  };

  const totalPrice = cart.reduce((sum, item) => sum + item.price * item.qty, 0);

  return (
    <>
      {/* 年齡驗證 Modal */}
      <AgeModal
        show={showModal}
        setShow={setShowModal}
        onConfirm={handleConfirm}
      />

      <div className={styles.container}>
        {/* 菜單列表 */}
        <main className={styles.menuList}>
          <h1 className={styles.title}>メニュー一覧</h1>
          <ul className={styles.list}>
            {menu.map((item) => (
              <li key={item.id} className={styles.item}>
                {item.image && (
                  <Image
                    src={item.image.url}
                    alt={item.name}
                    width={item.image.width}
                    height={item.image.height}
                    className={styles.menuImage}
                  />
                )}
                <p className={styles.name}>
                  {item.name} — {item.price}円
                </p>
                <button
                  className={styles.addButton}
                  onClick={() => addToCart(item)}
                >
                  追加
                </button>
                {item.comment && (
                  <p className={styles.comment}>{item.comment}</p>
                )}
                <hr className={styles.separator} />
              </li>
            ))}
          </ul>
        </main>

        {/* 購物車 */}
        <aside className={styles.cart}>
          <h2 className={styles.cartTitle}>注文状況</h2>
          {cart.length === 0 ? (
            <p className={styles.empty}>まだ注文はありません。</p>
          ) : (
            <>
              {cart.map((item) => (
                <div key={item.id} className={styles.cartItem}>
                  {item.image && (
                    <Image
                      src={item.image.url}
                      alt={item.name}
                      width={60}
                      height={40}
                      className={styles.cartImage}
                    />
                  )}
                  <p className={styles.cartName}>
                    {item.name} — {item.price}円 × {item.qty} ={" "}
                    {item.price * item.qty}円
                  </p>
                  <div className={styles.cartControls}>
                    <button
                      className={styles.qtyButton}
                      onClick={() => decreaseQty(item.id)}
                    >
                      ー
                    </button>
                    <button
                      className={styles.qtyButton}
                      onClick={() => increaseQty(item.id)}
                    >
                      ＋
                    </button>
                    <button
                      className={styles.removeButton}
                      onClick={() => removeFromCart(item.id)}
                    >
                      削除
                    </button>
                  </div>
                </div>
              ))}

              <p className={styles.total}>合計: {totalPrice}円</p>

              {/* 清空購物車按鈕 */}
              <button className={styles.clearButton} onClick={clearCart}>
                カートをクリア
              </button>

              {/* 確定支付按鈕在清空下面 */}
              <button
                className={styles.checkoutButton}
                onClick={() => {
                  alert("謝謝您的訂購！");
                  setCart([]);
                }}
              >
                確定支付
              </button>
            </>
          )}
        </aside>
      </div>
    </>
  );
}
