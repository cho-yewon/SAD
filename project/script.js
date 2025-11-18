document.addEventListener("DOMContentLoaded", () => {
    let isEmailChecked = false;

    // 각 설정 버튼 클릭 시 해당 섹션 보이기
    document.querySelectorAll('.section-link').forEach(button => {
        button.addEventListener('click', () => {
            document.querySelectorAll('.setting-section').forEach(section => {
                section.classList.add('hidden');
            });
            const targetId = button.getAttribute('data-target');
            document.getElementById(targetId).classList.remove('hidden');
        });
    });

        console.log("DOMContentLoaded triggered");
        const registerForm = document.querySelector("#register");
        const emailInput = document.querySelector("#email");
        const checkEmailButton = document.querySelector("#duplicateCheckButton");
    
        if (checkEmailButton) {
            checkEmailButton.addEventListener("click", async () => {
                const email = emailInput.value.trim();
    
                if (!email) {
                    alert("이메일을 입력해 주세요.");
                    return;
                }
    
                try {
                    const response = await fetch(`/api/duplicateCheckButton?email=${encodeURIComponent(email)}`);
                    const result = await response.json();
    
                    if (response.ok) {
                        if (result.isDuplicate) {
                            alert(result.message);
                        } else {
                            alert(result.message);
                        }
                    } else {
                        alert("서버 응답 오류: " + result.message);
                    }
                } catch (error) {
                    console.error("이메일 중복 체크 오류:", error);
                    alert("이메일 중복 체크 중 문제가 발생했습니다.");
                }
            });
        }
    
        if (registerForm) {
            registerForm.addEventListener("submit", async (event) => {
                console.log("Submit event triggered");
                event.preventDefault();
    
                const formData = new FormData(registerForm);
                const data = Object.fromEntries(formData.entries());
    
                try {
                    const response = await fetch("/api/register", {
                        method: "POST",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify(data),
                    });
    
                    const result = await response.json();
    
                    if (response.ok) {
                        alert(result.message || "회원가입이 성공적으로 완료되었습니다.");
                        window.location.href = "login.html";
                    } else {
                        alert(result.message || "회원가입에 실패했습니다.");
                    }
                } catch (error) {
                    console.error("회원가입 요청 오류:", error);
                    alert("회원가입 중 문제가 발생했습니다.");
                }
            });
        }
    });
    

    // 로그인 버튼 클릭 시
    const loginForm = document.querySelector("#login");

if (loginForm) {
  loginForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    const email = document.querySelector("#email").value;
    const password = document.querySelector("#password").value;

    if (!email || !password) {
      alert("사용자 이메일과 비밀번호를 입력해 주세요.");
      return;
    }

    try {
      const response = await fetch("/api/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      const result = await response.json();

      if (response.ok) {
        alert(result.message);

        localStorage.setItem("studentId", result.id);

        // 역할에 따라 다른 페이지로 이동
        if (result.role === "student") {
          window.location.href = "appealFrom.html";
        } else if (result.role === "teacher") {
          window.location.href = "teacherAttendance.html";
        } else {
          alert("알 수 없는 사용자 역할입니다.");
        }
      } else {
        alert(result.message);
      }
    } catch (error) {
      console.error("로그인 요청 오류:", error);
      alert("로그인 중 문제가 발생했습니다.");
    }
  });
}

document.querySelector("#update-info form").addEventListener("submit", async (event) => {
  event.preventDefault();

  const phoneNo = document.querySelector("#phone_no").value;
  const password = document.querySelector("#password").value;
  const studentId = 5;

  try {
      const response = await fetch("/api/update-info", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ student_id: studentId, phone_no: phoneNo, password }),
      });

      const result = await response.json();
      alert(result.message || "정보가 업데이트되었습니다.");
  } catch (error) {
      console.error("정보 업데이트 오류:", error);
      alert("정보 업데이트 중 문제가 발생했습니다.");
  }
});

document.querySelector("#set-notification form").addEventListener("submit", async (event) => {
  event.preventDefault();

  const pushNotification = document.querySelector("#push_notification").value;
  const emailNotification = document.querySelector("#email_notification").value;
  const studentId = 5;

  try {
      const response = await fetch("/api/set-notification", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ student_id: studentId, push_notification: pushNotification, email_notification: emailNotification }),
      });

      const result = await response.json();
      alert(result.message || "알림 설정이 저장되었습니다.");
  } catch (error) {
      console.error("알림 설정 저장 오류:", error);
      alert("알림 설정 저장 중 문제가 발생했습니다.");
  }
});

document.querySelector("#delete-account form").addEventListener("submit", async (event) => {
  event.preventDefault();

  const confirmText = document.querySelector("#confirm").value;
  if (confirmText !== "탈퇴") {
      alert('"탈퇴"를 정확히 입력하세요.');
      return;
  }

  const studentId = 5;

  try {
      const response = await fetch("/api/delete-account", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ student_id: studentId }),
      });

      const result = await response.json();
      alert(result.message || "회원 탈퇴가 완료되었습니다.");
      localStorage.removeItem("studentId");
      window.location.href = "login.html";
  } catch (error) {
      console.error("회원 탈퇴 오류:", error);
      alert("회원 탈퇴 중 문제가 발생했습니다.");
  }
});
