package org.zjkj.used_car.service;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;
import org.zjkj.used_car.entity.User;
import org.zjkj.used_car.repository.UserRepository;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.Map;
import java.util.Optional;
import java.util.Random;
import java.util.concurrent.TimeUnit;


@Service
public class UserService {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private StringRedisTemplate redisTemplate;

    @Autowired
    private JavaMailSender mailSender;

    @Value("${spring.mail.username}")
    private String fromEmail;

    // ========== 密码加密（SHA-256 加盐） ==========
    private String encrypt(String raw) {
        try {
            String salt = "used_car_2025_";
            MessageDigest md = MessageDigest.getInstance("SHA-256");
            byte[] bytes = md.digest((salt + raw).getBytes(StandardCharsets.UTF_8));
            StringBuilder sb = new StringBuilder();
            for (byte b : bytes) sb.append(String.format("%02x", b));
            return sb.toString();
        } catch (Exception e) {
            throw new RuntimeException("加密失败", e);
        }
    }

    private boolean match(String raw, String encrypted) {
        return encrypt(raw).equals(encrypted);
    }

    // ========== 发送验证码（真实邮件） ==========
    public Map<String, Object> sendCode(String email) {
        Map<String, Object> result = new HashMap<>();

        if (email == null || !email.matches("^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\\.[a-zA-Z]{2,}$")) {
            result.put("success", false);
            result.put("msg", "邮箱格式不正确");
            return result;
        }

        // 生成 6 位随机验证码
        String code = String.format("%06d", new Random().nextInt(1000000));

        // 存 Redis，5 分钟过期
        redisTemplate.opsForValue().set("verify:code:" + email, code, 5, TimeUnit.MINUTES);

        // 发送邮件
        try {
            SimpleMailMessage message = new SimpleMailMessage();
            message.setFrom(fromEmail);
            message.setTo(email);
            message.setSubject("【二手车估价系统】邮箱验证码");
            message.setText(
                    "您好！\n\n" +
                            "您正在使用中国二手车估价与市场分析系统。\n\n" +
                            "您的验证码是：" + code + "\n\n" +
                            "验证码 5 分钟内有效，请勿泄露给他人。\n\n" +
                            "如非本人操作，请忽略此邮件。\n\n" +
                            "—— 中国二手车估价系统"
            );
            mailSender.send(message);

            result.put("success", true);
            result.put("msg", "验证码已发送到 " + email + "，请查收");
            return result;
        } catch (Exception e) {
            e.printStackTrace();
            result.put("success", false);
            result.put("msg", "邮件发送失败：" + e.getMessage());
            return result;
        }
    }

    // ========== 注册 ==========
    public Map<String, Object> register(String username, String email, String code, String password) {
        Map<String, Object> result = new HashMap<>();

        if (username == null || !username.matches("^[a-zA-Z0-9_]{4,16}$")) {
            result.put("success", false);
            result.put("msg", "用户名需 4-16 位字母或数字");
            return result;
        }
        if (email == null || !email.matches("^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\\.[a-zA-Z]{2,}$")) {
            result.put("success", false);
            result.put("msg", "邮箱格式不正确");
            return result;
        }
        String savedCode = redisTemplate.opsForValue().get("verify:code:" + email);
        if (savedCode == null) {
            result.put("success", false);
            result.put("msg", "验证码已过期，请重新获取");
            return result;
        }
        if (!savedCode.equals(code)) {
            result.put("success", false);
            result.put("msg", "验证码错误");
            return result;
        }
        if (password == null || !password.matches("^(?=.*[A-Za-z])(?=.*\\d)[A-Za-z\\d!@#$%^&*()_+\\-=]{8,20}$")) {
            result.put("success", false);
            result.put("msg", "密码需 8-20 位，含字母和数字");
            return result;
        }
        if (userRepository.existsByUsername(username)) {
            result.put("success", false);
            result.put("msg", "用户名已被注册");
            return result;
        }
        if (userRepository.existsByEmail(email)) {
            result.put("success", false);
            result.put("msg", "邮箱已被注册");
            return result;
        }

        User user = new User();
        user.setUsername(username);
        user.setEmail(email);
        user.setPassword(encrypt(password));
        user.setCreateTime(LocalDateTime.now());
        userRepository.save(user);
        redisTemplate.delete("verify:code:" + email);

        result.put("success", true);
        result.put("msg", "注册成功");
        return result;
    }

    // ========== 登录 ==========
    public Map<String, Object> login(String account, String password) {
        Map<String, Object> result = new HashMap<>();
        if (account == null || password == null) {
            result.put("success", false);
            result.put("msg", "请输入账号和密码");
            return result;
        }

        Optional<User> userOpt = userRepository.findByUsername(account);
        if (userOpt.isEmpty()) {
            userOpt = userRepository.findByEmail(account);
        }
        if (userOpt.isEmpty()) {
            result.put("success", false);
            result.put("msg", "账号不存在");
            return result;
        }

        User user = userOpt.get();
        if (!match(password, user.getPassword())) {
            result.put("success", false);
            result.put("msg", "密码错误");
            return result;
        }

        user.setLastLogin(LocalDateTime.now());
        userRepository.save(user);

        result.put("success", true);
        result.put("msg", "登录成功");
        result.put("username", user.getUsername());
        result.put("email", user.getEmail());
        result.put("userId", user.getId());
        return result;
    }

    // ========== 重置密码 ==========
    public Map<String, Object> resetPassword(String email, String code, String newPassword) {
        Map<String, Object> result = new HashMap<>();

        String savedCode = redisTemplate.opsForValue().get("verify:code:" + email);
        if (savedCode == null) {
            result.put("success", false);
            result.put("msg", "验证码已过期");
            return result;
        }
        if (!savedCode.equals(code)) {
            result.put("success", false);
            result.put("msg", "验证码错误");
            return result;
        }

        Optional<User> userOpt = userRepository.findByEmail(email);
        if (userOpt.isEmpty()) {
            result.put("success", false);
            result.put("msg", "邮箱未注册");
            return result;
        }

        if (newPassword == null || !newPassword.matches("^(?=.*[A-Za-z])(?=.*\\d)[A-Za-z\\d!@#$%^&*()_+\\-=]{8,20}$")) {
            result.put("success", false);
            result.put("msg", "密码需 8-20 位，含字母和数字");
            return result;
        }

        User user = userOpt.get();
        user.setPassword(encrypt(newPassword));
        userRepository.save(user);
        redisTemplate.delete("verify:code:" + email);

        result.put("success", true);
        result.put("msg", "密码重置成功");
        return result;
    }

    /** 修改密码 */
    public Map<String, Object> changePassword(String username, String oldPassword, String newPassword) {
        Map<String, Object> result = new HashMap<>();

        if (username == null || oldPassword == null || newPassword == null) {
            result.put("success", false);
            result.put("msg", "参数不完整");
            return result;
        }

        Optional<User> userOpt = userRepository.findByUsername(username);
        if (userOpt.isEmpty()) {
            result.put("success", false);
            result.put("msg", "用户不存在");
            return result;
        }

        User user = userOpt.get();

        // 校验旧密码
        if (!match(oldPassword, user.getPassword())) {
            result.put("success", false);
            result.put("msg", "原密码错误");
            return result;
        }

        // 校验新密码格式
        if (!newPassword.matches("^(?=.*[A-Za-z])(?=.*\\d)[A-Za-z\\d!@#$%^&*()_+\\-=]{8,20}$")) {
            result.put("success", false);
            result.put("msg", "新密码需 8-20 位，含字母和数字");
            return result;
        }

        // 新旧密码不能相同
        if (match(newPassword, user.getPassword())) {
            result.put("success", false);
            result.put("msg", "新密码不能与原密码相同");
            return result;
        }

        user.setPassword(encrypt(newPassword));
        userRepository.save(user);

        result.put("success", true);
        result.put("msg", "密码修改成功");
        return result;
    }

}