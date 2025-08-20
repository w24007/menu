"use client";

import { Dispatch, SetStateAction } from "react";
import styles from "./AgeModal.module.css";

type AgeModalProps = {
  show: boolean;
  setShow: Dispatch<SetStateAction<boolean>>;
  onConfirm: () => void;
};

export default function AgeModal({ show, setShow, onConfirm }: AgeModalProps) {
  if (!show) return null;

  const handleNo = () => {
    alert("未成年のため閲覧できません。");
    // 方式1：關閉當前頁面（只有在瀏覽器標籤可行）
    window.close();

    // 方式2：跳轉到首頁（建議用此方式，window.close 可能被瀏覽器阻擋）
    window.location.href = "/";
  };

  return (
    <div className={styles.overlay}>
      <div className={styles.modal}>
        <h2>年齢確認</h2>
        <p>あなたは20歳以上ですか？</p>
        <div className={styles.actions}>
          <button
            className={styles.confirm}
            onClick={() => {
              onConfirm();
              setShow(false);
            }}
          >
            はい
          </button>
          <button className={styles.cancel} onClick={handleNo}>
            いいえ
          </button>
        </div>
      </div>
    </div>
  );
}
