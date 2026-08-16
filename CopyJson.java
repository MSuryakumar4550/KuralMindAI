import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;

public class CopyJson {
    public static void main(String[] args) {
        try {
            Path source = Paths.get("c:/Users/Suryakumar/Downloads/thirukkural.json");
            Path dest = Paths.get("c:/Users/Suryakumar/Downloads/KuralMindAI/kural-mind-ai-backend/src/main/resources/thirukkural.json");
            Files.createDirectories(dest.getParent());
            Files.copy(source, dest, StandardCopyOption.REPLACE_EXISTING);
            System.out.println("Copied successfully!");
        } catch (Exception e) {
            e.printStackTrace();
        }
    }
}
