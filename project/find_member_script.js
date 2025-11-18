document.getElementById("findMemberForm").addEventListener("submit", async (e) => {
  e.preventDefault();

  const email = document.getElementById("email").value;
  const phone_num = document.getElementById("phone").value;
  const resultDiv = document.getElementById("result");

  // 로딩 스피너 추가
  const spinner = document.createElement("div");
  spinner.className = "spinner";
  spinner.innerHTML = `<div class="loader"></div>`;
  resultDiv.innerHTML = "";
  resultDiv.appendChild(spinner);
  resultDiv.className = "show";

  try {
    const response = await fetch("http://localhost:3000/api/find-member", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ email, phone_num }),
    });

    const result = await response.json();

    if (result.success) {
      resultDiv.className = "success show";
      resultDiv.innerHTML = `
        <h2>회원 정보</h2>
        <p><strong>이름:</strong> ${result.username}</p>
        <p><strong>이메일:</strong> ${result.email}</p>
        <p><strong>전화번호:</strong> ${result.phone_num}</p>
        <p><strong>비밀번호:</strong> ${result.password}</p>
        <br>
        <a href="login.html">로그인</a>
      `;
    } else {
      resultDiv.className = "error show";
      resultDiv.textContent = result.message;
    }
  } catch (error) {
    console.error("Error fetching member information:", error);
    resultDiv.className = "error show";
    resultDiv.textContent = "오류가 발생했습니다. 다시 시도해 주세요.";
  }
});
